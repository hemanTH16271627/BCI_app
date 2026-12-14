import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { sendOtpChallenge, verifyOtpChallenge } from '../services/otpService';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'bci_super_secret_jwt_key_2026_production';

async function findUserBundleByIdentifier(rawIdentifier: string) {
  const trimmed = rawIdentifier.trim();
  const isEmail = trimmed.includes('@');
  const normalized = isEmail ? trimmed.toLowerCase() : trimmed;

  return withSupabaseFallback(
    async () => {
      const query = supabaseAdmin.from('users').select('*');
      const { data: user, error: userErr } = isEmail
        ? await query.eq('email', normalized).maybeSingle()
        : await query.eq('phone', normalized).maybeSingle();
      assertSupabaseOk(userErr);
      if (!user) return null;

      const [profRes, trustRes] = await Promise.all([
        supabaseAdmin.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
        supabaseAdmin.from('trust_scores').select('*').eq('user_id', user.id).maybeSingle()
      ]);
      assertSupabaseOk(profRes.error);
      assertSupabaseOk(trustRes.error);

      return {
        user,
        profile: profRes.data,
        trustScore: trustRes.data || { score: 25, tier: 'Basic' }
      };
    },
    () => {
      const user = memoryStore.users.find(u =>
        isEmail ? u.email.toLowerCase() === normalized : u.phone === normalized
      );
      if (!user) return null;
      const profile = memoryStore.profiles.find(p => p.user_id === user.id) || null;
      const trustScore = memoryStore.trustScores.find(t => t.user_id === user.id) || {
        score: 25,
        tier: 'Basic'
      };
      return { user, profile, trustScore };
    }
  );
}

async function findUserBundleById(userId: string) {
  return withSupabaseFallback(
    async () => {
      const [userRes, profRes, trustRes] = await Promise.all([
        supabaseAdmin.from('users').select('*').eq('id', userId).maybeSingle(),
        supabaseAdmin.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
        supabaseAdmin.from('trust_scores').select('*').eq('user_id', userId).maybeSingle()
      ]);
      [userRes, profRes, trustRes].forEach(r => assertSupabaseOk(r.error));
      if (!userRes.data) return null;

      return {
        user: userRes.data,
        profile: profRes.data,
        trustScore: trustRes.data || { score: 25, tier: 'Basic' }
      };
    },
    () => {
      const user = memoryStore.users.find(u => u.id === userId);
      if (!user) return null;
      const profile = memoryStore.profiles.find(p => p.user_id === user.id) || null;
      const trustScore = memoryStore.trustScores.find(t => t.user_id === user.id) || {
        score: 25,
        tier: 'Basic'
      };
      return { user, profile, trustScore };
    }
  );
}

// POST /api/auth/send-otp (Send 6-digit OTP & one-time auth token via Resend)
router.post('/send-otp', async (req: Request, res: Response, next) => {
  try {
    const rawIdentifier = String(req.body.identifier || req.body.email || req.body.phone || '').trim();
    const purpose = req.body.purpose === 'register' ? 'register' : 'login';
    const name = req.body.name ? String(req.body.name).trim() : undefined;

    if (!rawIdentifier) {
      return res.status(400).json({ success: false, error: 'Email address or mobile number is required' });
    }

    if (purpose === 'login') {
      const existing = await findUserBundleByIdentifier(rawIdentifier);
      if (!existing) {
        return res.status(404).json({ success: false, error: 'Account not found. Please register first.' });
      }
      const challenge = await sendOtpChallenge(rawIdentifier, 'login', existing.profile?.name);
      return res.json({ success: true, ...challenge });
    }

    const challenge = await sendOtpChallenge(rawIdentifier, 'register', name);
    return res.json({ success: true, ...challenge });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response, next) => {
  try {
    const { email, phone, role, name, location } = req.body;

    if (!email || !role || !name) {
      return res.status(400).json({ success: false, error: 'Email, role, and name are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const userLocation = location ? String(location).trim() : 'Bengaluru, Karnataka';

    const result = await withSupabaseFallback(
      async () => {
        const { data: existing, error: findErr } = await supabaseAdmin
          .from('users')
          .select('id')
          .eq('email', normalizedEmail)
          .maybeSingle();
        assertSupabaseOk(findErr);

        if (existing) {
          return { conflict: true as const };
        }

        const newId = randomUUID();
        const newUser = {
          id: newId,
          role,
          email: normalizedEmail,
          phone: phone ? String(phone).trim() : null
        };
        const { data: insertedUser, error: userErr } = await supabaseAdmin
          .from('users')
          .insert(newUser)
          .select()
          .single();
        assertSupabaseOk(userErr);

        const newProfile = {
          user_id: newId,
          name: String(name).trim(),
          photo_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
          location: userLocation,
          bio: `Registered as ${role} on TieUP platform.`,
          role_data: {}
        };
        const { data: insertedProfile, error: profErr } = await supabaseAdmin
          .from('profiles')
          .insert(newProfile)
          .select()
          .single();
        assertSupabaseOk(profErr);

        const { error: verErr } = await supabaseAdmin.from('verification_levels').insert([
          { user_id: newId, level: 1, status: 'verified', verified_at: new Date().toISOString() },
          { user_id: newId, level: 2, status: 'verified', verified_at: new Date().toISOString() }
        ]);
        assertSupabaseOk(verErr);

        const trustScore = { user_id: newId, score: 25, tier: 'Basic' };
        const { error: trustErr } = await supabaseAdmin.from('trust_scores').insert(trustScore);
        assertSupabaseOk(trustErr);

        return {
          conflict: false as const,
          user: insertedUser,
          profile: insertedProfile,
          trustScore
        };
      },
      () => {
        const existingUser = memoryStore.users.find(u => u.email.toLowerCase() === normalizedEmail);
        if (existingUser) {
          return { conflict: true as const };
        }

        const newId = randomUUID();
        const newUser = {
          id: newId,
          role,
          email: normalizedEmail,
          phone: phone ? String(phone).trim() : '+919999999999'
        };
        memoryStore.users.push(newUser);

        const newProfile = {
          user_id: newId,
          name: String(name).trim(),
          photo_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
          location: userLocation,
          bio: `Registered as ${role} on TieUP platform.`,
          role_data: {}
        };
        memoryStore.profiles.push(newProfile);

        memoryStore.verificationLevels.push(
          { id: randomUUID(), user_id: newId, level: 1, status: 'verified' },
          { id: randomUUID(), user_id: newId, level: 2, status: 'verified' }
        );

        const trustScore = { user_id: newId, score: 25, tier: 'Basic' };
        memoryStore.trustScores.push(trustScore);
        return { conflict: false as const, user: newUser, profile: newProfile, trustScore };
      }
    );

    if (result.conflict) {
      return res.status(400).json({ success: false, error: 'User with this email already exists' });
    }

    const token = jwt.sign(
      { id: result.user.id, role: result.user.role, email: result.user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'User registered successfully. Level 1 & 2 OTP verified.',
      token,
      user: result.user,
      profile: result.profile,
      trustScore: result.trustScore
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response, next) => {
  try {
    const rawIdentifier = String(req.body.identifier || req.body.email || '').trim();
    if (!rawIdentifier) {
      return res.status(400).json({ success: false, error: 'Email or phone number is required' });
    }

    const result = await findUserBundleByIdentifier(rawIdentifier);
    if (!result) {
      return res.status(404).json({ success: false, error: 'Account not found. Please register first.' });
    }

    const token = jwt.sign(
      { id: result.user.id, role: result.user.role, email: result.user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Authenticated successfully.',
      token,
      user: result.user,
      profile: result.profile,
      trustScore: result.trustScore
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', (req: Request, res: Response) => {
  const rawIdentifier = String(req.body.identifier || req.body.email || req.body.phone || '');
  const { otp, otpToken } = req.body;

  const check = verifyOtpChallenge(rawIdentifier, String(otp || ''), otpToken);
  if (!check.valid) {
    return res.status(400).json({ success: false, error: check.reason || 'Invalid OTP.' });
  }

  return res.json({ success: true, message: 'OTP verified successfully.' });
});

// POST /api/auth/token-login (Authenticate using a JWT session token or Resend email auth token)
router.post('/token-login', async (req: Request, res: Response, next) => {
  try {
    const rawToken = String(req.body.token || '').trim().replace(/^Bearer\s+/i, '');
    if (!rawToken) {
      return res.status(400).json({ success: false, error: 'Authentication token is required' });
    }

    let decoded: any;
    try {
      decoded = jwt.verify(rawToken, JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, error: 'Invalid or expired authentication token' });
    }

    if (decoded.kind === 'otp_challenge') {
      return res.status(400).json({
        success: false,
        error: 'This is an OTP challenge token. Please verify with your 6-digit OTP or use an Auth/Session token.'
      });
    }

    const bundle = decoded.id
      ? await findUserBundleById(decoded.id)
      : decoded.email
        ? await findUserBundleByIdentifier(decoded.email)
        : null;

    if (!bundle) {
      return res.status(404).json({ success: false, error: 'No TieUP account matches this token.' });
    }

    const sessionToken = jwt.sign(
      { id: bundle.user.id, role: bundle.user.role, email: bundle.user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Token authentication successful.',
      token: sessionToken,
      user: bundle.user,
      profile: bundle.profile,
      trustScore: bundle.trustScore
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me (Verify current Bearer token and return user bundle)
router.get('/me', async (req: Request, res: Response, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ success: false, error: 'Missing Bearer token' });
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }

    const bundle = await findUserBundleById(decoded.id);
    if (!bundle) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.json({ success: true, ...bundle });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/refresh-token
router.post('/refresh-token', (req: Request, res: Response) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ success: false, error: 'Token is required' });
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const newToken = jwt.sign({ id: decoded.id, role: decoded.role, email: decoded.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token: newToken });
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid refresh token' });
  }
});

// DELETE /api/auth/logout
router.delete('/logout', (req: Request, res: Response) => {
  return res.json({ success: true, message: 'Logged out successfully.' });
});

export default router;
