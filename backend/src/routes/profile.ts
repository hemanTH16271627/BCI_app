import { Router, Response } from 'express';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { computeTrustScore } from '../services/trustScoreService';

const router = Router();

// GET /api/profile/:userId
router.get('/:userId', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { userId } = req.params;
    const data = await withSupabaseFallback(
      async () => {
        const [profRes, userRes, trustRes, verRes] = await Promise.all([
          supabaseAdmin.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
          supabaseAdmin.from('users').select('id, role, email').eq('id', userId).maybeSingle(),
          supabaseAdmin.from('trust_scores').select('*').eq('user_id', userId).maybeSingle(),
          supabaseAdmin.from('verification_levels').select('level, status').eq('user_id', userId)
        ]);
        [profRes, userRes, trustRes, verRes].forEach(r => assertSupabaseOk(r.error));
        if (!profRes.data) return null;

        return {
          user: userRes.data,
          profile: profRes.data,
          trustScore: trustRes.data || { score: 10, tier: 'Basic' },
          verifications: verRes.data || []
        };
      },
      () => {
        const profile = memoryStore.profiles.find(p => p.user_id === userId);
        if (!profile) return null;
        const user = memoryStore.users.find(u => u.id === userId);
        const trust = memoryStore.trustScores.find(t => t.user_id === userId) || { score: 10, tier: 'Basic' };
        const verifications = memoryStore.verificationLevels.filter(v => v.user_id === userId);
        return {
          user: { id: user?.id, role: user?.role, email: user?.email },
          profile,
          trustScore: trust,
          verifications: verifications.map(v => ({ level: v.level, status: v.status }))
        };
      }
    );

    if (!data) {
      return res.status(404).json({ success: false, error: 'Profile not found' });
    }

    return res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

// PUT /api/profile/:userId
router.put('/:userId', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { userId } = req.params;
    const { name, bio, location, photo_url, role_data } = req.body;

    const updated = await withSupabaseFallback(
      async () => {
        const { data: current, error: getErr } = await supabaseAdmin
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();
        assertSupabaseOk(getErr);
        if (!current) return null;

        const { data, error } = await supabaseAdmin
          .from('profiles')
          .update({
            name: name || current.name,
            bio: bio !== undefined ? bio : current.bio,
            location: location || current.location,
            photo_url: photo_url || current.photo_url,
            role_data: role_data || current.role_data,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', userId)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        const profileIndex = memoryStore.profiles.findIndex(p => p.user_id === userId);
        if (profileIndex === -1) return null;

        memoryStore.profiles[profileIndex] = {
          ...memoryStore.profiles[profileIndex],
          name: name || memoryStore.profiles[profileIndex].name,
          bio: bio !== undefined ? bio : memoryStore.profiles[profileIndex].bio,
          location: location || memoryStore.profiles[profileIndex].location,
          photo_url: photo_url || memoryStore.profiles[profileIndex].photo_url,
          role_data: role_data || memoryStore.profiles[profileIndex].role_data
        };
        return memoryStore.profiles[profileIndex];
      }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Profile not found' });
    }

    return res.json({ success: true, profile: updated });
  } catch (err) {
    next(err);
  }
});

// POST /api/profile/photo
router.post('/photo', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { photo_url } = req.body;
    const userId = req.user?.id;
    if (!userId || !photo_url) {
      return res.status(400).json({ success: false, error: 'Missing image payload' });
    }

    await withSupabaseFallback(
      async () => {
        const { error } = await supabaseAdmin
          .from('profiles')
          .update({ photo_url, updated_at: new Date().toISOString() })
          .eq('user_id', userId);
        assertSupabaseOk(error);
      },
      () => {
        const profile = memoryStore.profiles.find(p => p.user_id === userId);
        if (profile) profile.photo_url = photo_url;
      }
    );

    return res.json({ success: true, photo_url });
  } catch (err) {
    next(err);
  }
});

// GET /api/profile/:userId/trust-score
router.get('/:userId/trust-score', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { userId } = req.params;
    const result = await computeTrustScore(userId);
    return res.json({ success: true, trustScore: result });
  } catch (err) {
    next(err);
  }
});

export default router;
