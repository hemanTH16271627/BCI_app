import { Router, Response } from 'express';
import { randomUUID } from 'crypto';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, requireRoles, AuthenticatedRequest } from '../middleware/auth';
import { computeTrustScore } from '../services/trustScoreService';

const router = Router();

const LEVEL_MAP: Record<number, string> = {
  1: 'Level 1 – Email verified',
  2: 'Level 2 – Phone OTP verified',
  3: 'Level 3 – Identity / KYC document uploaded + admin reviewed',
  4: 'Level 4 – PAN / Aadhaar status confirmed (badge only, no raw number stored)',
  5: 'Level 5 – Business / Company registration verified',
  6: 'Level 6 – Education / Skill / Employment verified',
  7: 'Level 7 – Authorized financial credibility indicator'
};

// GET /api/verification/status/:userId
router.get('/status/:userId', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { userId } = req.params;
    const userVerifications = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('verification_levels')
          .select('*')
          .eq('user_id', userId);
        assertSupabaseOk(error);
        return data || [];
      },
      () => memoryStore.verificationLevels.filter(v => v.user_id === userId)
    );

    const levelsStatus = [1, 2, 3, 4, 5, 6, 7].map(lvl => {
      const found = userVerifications.find((v: any) => v.level === lvl);
      return {
        level: lvl,
        title: LEVEL_MAP[lvl],
        status: found ? found.status : 'unverified',
        verified_at: found?.verified_at || null
      };
    });

    const trustScore = await computeTrustScore(userId);

    return res.json({
      success: true,
      userId,
      trustScore,
      levels: levelsStatus
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/verification/request
router.post('/request', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const { level, documentType } = req.body;

    if (!level || level < 1 || level > 7) {
      return res.status(400).json({ success: false, error: 'Valid verification level (1-7) is required' });
    }

    await withSupabaseFallback(
      async () => {
        const { error: upsertErr } = await supabaseAdmin
          .from('verification_levels')
          .upsert(
            {
              user_id: userId,
              level: Number(level),
              status: 'pending'
            },
            { onConflict: 'user_id,level' }
          );
        assertSupabaseOk(upsertErr);

        const { error: logErr } = await supabaseAdmin.from('audit_logs').insert({
          id: randomUUID(),
          user_id: userId,
          action: 'VERIFICATION_REQUESTED',
          entity: 'verification_levels',
          metadata: { level, documentType }
        });
        assertSupabaseOk(logErr);
      },
      () => {
        const existing = memoryStore.verificationLevels.find(
          v => v.user_id === userId && v.level === level
        );
        if (existing) {
          existing.status = 'pending';
        } else {
          memoryStore.verificationLevels.push({
            id: randomUUID(),
            user_id: userId,
            level: Number(level),
            status: 'pending'
          });
        }

        (memoryStore.auditLogs as any[]).push({
          id: randomUUID(),
          user_id: userId,
          action: 'VERIFICATION_REQUESTED',
          entity: 'verification_levels',
          metadata: { level, documentType },
          created_at: new Date().toISOString()
        });
      }
    );

    return res.json({
      success: true,
      message: `Verification request for Level ${level} submitted for admin review. No raw document numbers retained.`,
      status: 'pending'
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/verification/admin-review (Admin Only)
router.put('/admin-review', authenticateJWT, requireRoles('admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { userId, level, status, notes } = req.body;

    if (!userId || !level || !status) {
      return res.status(400).json({ success: false, error: 'Missing parameters' });
    }

    await withSupabaseFallback(
      async () => {
        const { error } = await supabaseAdmin
          .from('verification_levels')
          .upsert(
            {
              user_id: userId,
              level: Number(level),
              status,
              verified_at: status === 'verified' ? new Date().toISOString() : null,
              notes
            },
            { onConflict: 'user_id,level' }
          );
        assertSupabaseOk(error);
      },
      () => {
        const vItem = memoryStore.verificationLevels.find(
          v => v.user_id === userId && v.level === level
        );
        if (vItem) {
          vItem.status = status;
          vItem.verified_at = status === 'verified' ? new Date().toISOString() : undefined;
          vItem.notes = notes;
        } else {
          memoryStore.verificationLevels.push({
            id: randomUUID(),
            user_id: userId,
            level: Number(level),
            status,
            verified_at: status === 'verified' ? new Date().toISOString() : undefined,
            notes
          });
        }
      }
    );

    const updatedTrust = await computeTrustScore(userId);

    return res.json({
      success: true,
      message: `Verification level ${level} for user ${userId} updated to ${status}.`,
      updatedTrust
    });
  } catch (err) {
    next(err);
  }
});

export default router;
