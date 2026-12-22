import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import {
  memoryStore,
  supabaseAdmin,
  withSupabaseFallback,
  assertSupabaseOk,
  isSupabaseFallbackError
} from '../config/supabase';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { aadhaarOtpSendLimiter, aadhaarOtpVerifyLimiter } from '../middleware/rateLimiter';
import {
  AADHAAR_DISCLAIMER,
  createAadhaarOtpChallenge,
  getChallengeMetaForResend,
  hashAadhaarReference,
  maskAadhaar,
  normalizeAadhaarInput,
  validateAadhaarDigits,
  verifyAadhaarOtpChallenge
} from '../services/aadhaarService';
import { computeTrustScore } from '../services/trustScoreService';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'bci_super_secret_jwt_key_2026_production';

const sendOtpSchema = z.object({
  aadhaarNumber: z.string().optional(),
  resendChallengeId: z.string().uuid().optional(),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'User consent and authorization is required.' })
  }),
  mode: z.enum(['login', 'register']).default('login'),
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().optional(),
  role: z.enum(['entrepreneur', 'investor', 'resource_provider', 'job_seeker']).optional(),
  location: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(20).optional(),
  ttlSeconds: z.number().int().min(1).max(60).optional()
});

const verifyOtpSchema = z.object({
  challengeId: z.string().uuid('Invalid OTP session ID'),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be a 6-digit numeric code')
});

async function findAccountByAadhaarHash(aadhaarHash: string) {
  return withSupabaseFallback(
    async () => {
      const { data: profiles, error: profErr } = await supabaseAdmin.from('profiles').select('*');
      assertSupabaseOk(profErr);

      const matchedProfile = (profiles || []).find(
        (p: any) => p?.role_data?.aadhaar_demo_hash === aadhaarHash
      );
      if (!matchedProfile) return null;

      const [userRes, trustRes] = await Promise.all([
        supabaseAdmin.from('users').select('*').eq('id', matchedProfile.user_id).maybeSingle(),
        supabaseAdmin.from('trust_scores').select('*').eq('user_id', matchedProfile.user_id).maybeSingle()
      ]);
      assertSupabaseOk(userRes.error);
      assertSupabaseOk(trustRes.error);
      if (!userRes.data) return null;

      return {
        user: userRes.data,
        profile: matchedProfile,
        trustScore: trustRes.data || { score: 25, tier: 'Basic' }
      };
    },
    () => {
      const matchedProfile = memoryStore.profiles.find(
        (p: any) => p?.role_data?.aadhaar_demo_hash === aadhaarHash
      );
      if (!matchedProfile) return null;
      const user = memoryStore.users.find(u => u.id === matchedProfile.user_id);
      if (!user) return null;
      const trustScore = memoryStore.trustScores.find(t => t.user_id === user.id) || {
        score: 25,
        tier: 'Basic'
      };
      return { user, profile: matchedProfile, trustScore };
    }
  );
}

async function emailExists(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  return withSupabaseFallback(
    async () => {
      const { data, error } = await supabaseAdmin
        .from('users')
        .select('id')
        .eq('email', normalized)
        .maybeSingle();
      assertSupabaseOk(error);
      return Boolean(data);
    },
    () => memoryStore.users.some(u => u.email.toLowerCase() === normalized)
  );
}

async function recordAadhaarVerification(
  userId: string,
  aadhaarHash: string,
  maskedAadhaar: string,
  verifiedAt: string
) {
  await withSupabaseFallback(
    async () => {
      const { data: currentProfile, error: getErr } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      assertSupabaseOk(getErr);

      const nextRoleData = {
        ...(currentProfile?.role_data || {}),
        aadhaar_demo_verified: true,
        aadhaar_demo_masked: maskedAadhaar,
        aadhaar_demo_hash: aadhaarHash,
        aadhaar_demo_verified_at: verifiedAt
      };

      const { error: updErr } = await supabaseAdmin
        .from('profiles')
        .update({ role_data: nextRoleData, updated_at: verifiedAt })
        .eq('user_id', userId);
      assertSupabaseOk(updErr);

      // Update simulated verification level 4 badge
      const { error: verErr } = await supabaseAdmin
        .from('verification_levels')
        .upsert(
          {
            user_id: userId,
            level: 4,
            status: 'verified',
            verified_at: verifiedAt,
            notes: 'Simulated Demo Aadhaar OTP Verification (No raw Aadhaar stored)'
          },
          { onConflict: 'user_id,level' }
        );
      assertSupabaseOk(verErr);

      // Also persist into aadhaar_demo_verifications if schema table exists
      const { error: aadhaarTableErr } = await supabaseAdmin
        .from('aadhaar_demo_verifications')
        .upsert(
          {
            user_id: userId,
            aadhaar_hash: aadhaarHash,
            masked_aadhaar: maskedAadhaar,
            status: 'verified',
            verified_at: verifiedAt,
            consent_accepted: true
          },
          { onConflict: 'user_id' }
        );
      if (aadhaarTableErr && !isSupabaseFallbackError(aadhaarTableErr)) {
        // Ignore if table not yet migrated in live DB; role_data & verification_levels already updated
      }

      const { error: logErr } = await supabaseAdmin.from('audit_logs').insert({
        id: randomUUID(),
        user_id: userId,
        action: 'AADHAAR_DEMO_OTP_VERIFIED',
        entity: 'profiles',
        metadata: { masked_aadhaar: maskedAadhaar, simulated: true }
      });
      assertSupabaseOk(logErr);
    },
    () => {
      const profile = memoryStore.profiles.find(p => p.user_id === userId);
      if (profile) {
        profile.role_data = {
          ...(profile.role_data || {}),
          aadhaar_demo_verified: true,
          aadhaar_demo_masked: maskedAadhaar,
          aadhaar_demo_hash: aadhaarHash,
          aadhaar_demo_verified_at: verifiedAt
        };
      }
      const existingLevel = memoryStore.verificationLevels.find(
        v => v.user_id === userId && v.level === 4
      );
      if (existingLevel) {
        existingLevel.status = 'verified';
        existingLevel.verified_at = verifiedAt;
      } else {
        memoryStore.verificationLevels.push({
          id: randomUUID(),
          user_id: userId,
          level: 4,
          status: 'verified',
          verified_at: verifiedAt
        });
      }
    }
  );
}

// POST /api/aadhaar/send-otp
router.post('/send-otp', aadhaarOtpSendLimiter, async (req: Request, res: Response, next) => {
  try {
    const parsed = sendOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Invalid request payload';
      return res.status(400).json({ success: false, error: firstIssue });
    }

    const { aadhaarNumber, resendChallengeId, mode, name, email, role, location, phone, ttlSeconds } = parsed.data;

    if (resendChallengeId) {
      const prev = getChallengeMetaForResend(resendChallengeId);
      if (!prev) {
        return res.status(400).json({
          success: false,
          error: 'Previous OTP session expired. Please re-enter the 12-digit test number.'
        });
      }
      const nextChallenge = createAadhaarOtpChallenge({
        aadhaarHash: prev.aadhaarHash,
        maskedAadhaar: prev.maskedAadhaar,
        mode: prev.mode,
        userId: prev.userId,
        registrationData: prev.registrationData,
        ttlMsOverride: ttlSeconds && process.env.NODE_ENV !== 'production' ? ttlSeconds * 1000 : undefined
      });
      if (!nextChallenge.ok) {
        return res.status(nextChallenge.status).json({
          success: false,
          error: nextChallenge.error,
          retryAfterSeconds: nextChallenge.retryAfterSeconds
        });
      }
      return res.json({
        success: true,
        simulated: true,
        disclaimer: AADHAAR_DISCLAIMER,
        message: 'New simulated 6-digit demo OTP generated. No SMS was sent.',
        ...nextChallenge
      });
    }

    const digits = normalizeAadhaarInput(aadhaarNumber || '');
    const digitCheck = validateAadhaarDigits(digits);
    if (!digitCheck.valid) {
      return res.status(400).json({ success: false, error: digitCheck.error });
    }

    const aadhaarHash = hashAadhaarReference(digits);
    const maskedAadhaar = maskAadhaar(digits);

    if (mode === 'register') {
      if (!name || !email) {
        return res.status(400).json({
          success: false,
          error: 'Full name and email address are required for registration.'
        });
      }
      const existingByAadhaar = await findAccountByAadhaarHash(aadhaarHash);
      if (existingByAadhaar) {
        return res.status(409).json({
          success: false,
          error: `An account is already registered with simulated Aadhaar ${maskedAadhaar}. Please sign in instead.`
        });
      }
      if (await emailExists(email)) {
        return res.status(409).json({
          success: false,
          error: 'An account with this email already exists. Please sign in instead.'
        });
      }

      const challenge = createAadhaarOtpChallenge({
        aadhaarHash,
        maskedAadhaar,
        mode: 'register',
        registrationData: {
          name,
          email: email.toLowerCase(),
          role: role || 'entrepreneur',
          location: location || 'Bengaluru, Karnataka',
          phone
        },
        ttlMsOverride: ttlSeconds && process.env.NODE_ENV !== 'production' ? ttlSeconds * 1000 : undefined
      });

      if (!challenge.ok) {
        return res.status(challenge.status).json({
          success: false,
          error: challenge.error,
          retryAfterSeconds: challenge.retryAfterSeconds
        });
      }

      return res.json({
        success: true,
        simulated: true,
        disclaimer: AADHAAR_DISCLAIMER,
        message: 'Simulated 6-digit demo OTP generated for demonstration. No SMS was sent.',
        ...challenge
      });
    }

    // mode === 'login'
    const existingAccount = await findAccountByAadhaarHash(aadhaarHash);
    if (!existingAccount) {
      return res.status(404).json({
        success: false,
        error: `No account is linked to simulated Aadhaar ${maskedAadhaar}. Please register first.`
      });
    }

    const challenge = createAadhaarOtpChallenge({
      aadhaarHash,
      maskedAadhaar,
      mode: 'login',
      userId: existingAccount.user.id,
      ttlMsOverride: ttlSeconds && process.env.NODE_ENV !== 'production' ? ttlSeconds * 1000 : undefined
    });

    if (!challenge.ok) {
      return res.status(challenge.status).json({
        success: false,
        error: challenge.error,
        retryAfterSeconds: challenge.retryAfterSeconds
      });
    }

    return res.json({
      success: true,
      simulated: true,
      disclaimer: AADHAAR_DISCLAIMER,
      message: 'Simulated 6-digit demo OTP generated for demonstration. No SMS was sent.',
      ...challenge
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/aadhaar/verify-otp
router.post('/verify-otp', aadhaarOtpVerifyLimiter, async (req: Request, res: Response, next) => {
  try {
    const parsed = verifyOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Invalid OTP request';
      return res.status(400).json({ success: false, error: firstIssue });
    }

    const { challengeId, otp } = parsed.data;
    const verification = verifyAadhaarOtpChallenge(challengeId, otp);

    if (!verification.ok) {
      return res.status(verification.status).json({
        success: false,
        code: verification.code,
        error: verification.error,
        attemptsRemaining: verification.attemptsRemaining
      });
    }

    const { challenge } = verification;
    const verifiedAt = new Date().toISOString();
    let user: any;
    let profile: any;

    if (challenge.mode === 'register' && challenge.registrationData) {
      const reg = challenge.registrationData;
      // Double-check duplicate registration right before creating
      if ((await findAccountByAadhaarHash(challenge.aadhaarHash)) || (await emailExists(reg.email))) {
        return res.status(409).json({
          success: false,
          error: 'Duplicate registration blocked: account already exists.'
        });
      }

      const newId = randomUUID();
      const created = await withSupabaseFallback(
        async () => {
          const newUser = {
            id: newId,
            role: reg.role,
            email: reg.email,
            phone: reg.phone || null
          };
          const { data: uData, error: uErr } = await supabaseAdmin
            .from('users')
            .insert(newUser)
            .select()
            .single();
          assertSupabaseOk(uErr);

          const newProfile = {
            user_id: newId,
            name: reg.name,
            photo_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
            location: reg.location || 'Bengaluru, Karnataka',
            bio: `Registered via Simulated Aadhaar OTP as ${reg.role} on TieUP.`,
            role_data: {
              aadhaar_demo_verified: true,
              aadhaar_demo_masked: challenge.maskedAadhaar,
              aadhaar_demo_hash: challenge.aadhaarHash,
              aadhaar_demo_verified_at: verifiedAt
            }
          };
          const { data: pData, error: pErr } = await supabaseAdmin
            .from('profiles')
            .insert(newProfile)
            .select()
            .single();
          assertSupabaseOk(pErr);

          const { error: vErr } = await supabaseAdmin.from('verification_levels').insert([
            { user_id: newId, level: 1, status: 'verified', verified_at: verifiedAt },
            { user_id: newId, level: 2, status: 'verified', verified_at: verifiedAt },
            {
              user_id: newId,
              level: 4,
              status: 'verified',
              verified_at: verifiedAt,
              notes: 'Simulated Demo Aadhaar OTP Verification'
            }
          ]);
          assertSupabaseOk(vErr);

          return { user: uData, profile: pData };
        },
        () => {
          const newUser = {
            id: newId,
            role: reg.role,
            email: reg.email,
            phone: reg.phone || '+919999999999'
          };
          memoryStore.users.push(newUser);
          const newProfile = {
            user_id: newId,
            name: reg.name,
            photo_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
            location: reg.location || 'Bengaluru, Karnataka',
            bio: `Registered via Simulated Aadhaar OTP as ${reg.role} on TieUP.`,
            role_data: {
              aadhaar_demo_verified: true,
              aadhaar_demo_masked: challenge.maskedAadhaar,
              aadhaar_demo_hash: challenge.aadhaarHash,
              aadhaar_demo_verified_at: verifiedAt
            }
          };
          memoryStore.profiles.push(newProfile);
          memoryStore.verificationLevels.push(
            { id: randomUUID(), user_id: newId, level: 1, status: 'verified', verified_at: verifiedAt },
            { id: randomUUID(), user_id: newId, level: 2, status: 'verified', verified_at: verifiedAt },
            { id: randomUUID(), user_id: newId, level: 4, status: 'verified', verified_at: verifiedAt }
          );
          return { user: newUser, profile: newProfile };
        }
      );

      user = created.user;
      profile = created.profile;
      await recordAadhaarVerification(user.id, challenge.aadhaarHash, challenge.maskedAadhaar, verifiedAt);
    } else {
      const account = await findAccountByAadhaarHash(challenge.aadhaarHash);
      if (!account) {
        return res.status(404).json({ success: false, error: 'Account not found for verification.' });
      }
      await recordAadhaarVerification(
        account.user.id,
        challenge.aadhaarHash,
        challenge.maskedAadhaar,
        verifiedAt
      );
      const refreshed = await findAccountByAadhaarHash(challenge.aadhaarHash);
      user = refreshed?.user || account.user;
      profile = refreshed?.profile || account.profile;
    }

    const trustScore = await computeTrustScore(user.id);
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email, aadhaarDemoVerified: true },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      verified: true,
      simulated: true,
      disclaimer: AADHAAR_DISCLAIMER,
      message: 'Simulated Aadhaar OTP verified successfully.',
      token,
      user,
      profile,
      trustScore,
      verificationStatus: {
        verified: true,
        status: 'verified',
        maskedAadhaar: challenge.maskedAadhaar,
        verifiedAt
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/aadhaar/verification-status
router.get('/verification-status', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const requestedUserId = String(req.query.userId || req.user?.id || '').trim();
    if (!requestedUserId) {
      return res.status(400).json({ success: false, error: 'User ID is required' });
    }

    const statusPayload = await withSupabaseFallback(
      async () => {
        const [profRes, trustRes, verRes] = await Promise.all([
          supabaseAdmin.from('profiles').select('role_data').eq('user_id', requestedUserId).maybeSingle(),
          supabaseAdmin.from('trust_scores').select('*').eq('user_id', requestedUserId).maybeSingle(),
          supabaseAdmin
            .from('verification_levels')
            .select('status, verified_at')
            .eq('user_id', requestedUserId)
            .eq('level', 4)
            .maybeSingle()
        ]);
        [profRes, trustRes, verRes].forEach(r => assertSupabaseOk(r.error));

        const roleData = profRes.data?.role_data || {};
        const verified = Boolean(roleData.aadhaar_demo_verified);

        return {
          verified,
          status: verified ? 'verified' : 'unverified',
          maskedAadhaar: roleData.aadhaar_demo_masked || null,
          verifiedAt: roleData.aadhaar_demo_verified_at || verRes.data?.verified_at || null,
          trustScore: trustRes.data || { score: 25, tier: 'Basic' }
        };
      },
      () => {
        const profile = memoryStore.profiles.find(p => p.user_id === requestedUserId);
        const trust = memoryStore.trustScores.find(t => t.user_id === requestedUserId) || {
          score: 25,
          tier: 'Basic'
        };
        const roleData: any = profile?.role_data || {};
        const verified = Boolean(roleData.aadhaar_demo_verified);

        return {
          verified,
          status: verified ? 'verified' : 'unverified',
          maskedAadhaar: roleData.aadhaar_demo_masked || null,
          verifiedAt: roleData.aadhaar_demo_verified_at || null,
          trustScore: trust
        };
      }
    );

    return res.json({
      success: true,
      simulated: true,
      disclaimer: AADHAAR_DISCLAIMER,
      userId: requestedUserId,
      ...statusPayload
    });
  } catch (err) {
    next(err);
  }
});

export default router;
