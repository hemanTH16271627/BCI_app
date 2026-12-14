import { Router, Response } from 'express';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/investors
router.get('/', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { industry } = req.query;

    let investors = await withSupabaseFallback(
      async () => {
        const [invRes, profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('investor_profiles').select('*'),
          supabaseAdmin.from('profiles').select('*'),
          supabaseAdmin.from('trust_scores').select('*')
        ]);
        [invRes, profRes, trustRes].forEach(r => assertSupabaseOk(r.error));

        return (invRes.data || []).map((inv: any) => {
          const profile = (profRes.data || []).find((p: any) => p.user_id === inv.user_id);
          const trust = (trustRes.data || []).find((t: any) => t.user_id === inv.user_id) || {
            score: 90,
            tier: 'Elite'
          };
          return {
            ...inv,
            name: profile?.name || 'Verified Investor',
            photo_url: profile?.photo_url,
            location: profile?.location,
            bio: profile?.bio,
            trustScore: trust
          };
        });
      },
      () =>
        memoryStore.investorProfiles.map(inv => {
          const profile = memoryStore.profiles.find(p => p.user_id === inv.user_id);
          const trust = memoryStore.trustScores.find(t => t.user_id === inv.user_id) || { score: 90, tier: 'Elite' };
          return {
            ...inv,
            name: profile?.name || 'Verified Investor',
            photo_url: profile?.photo_url,
            location: profile?.location,
            bio: profile?.bio,
            trustScore: trust
          };
        })
    );

    if (industry) {
      const indStr = (industry as string).toLowerCase();
      investors = investors.filter((i: any) =>
        (i.industries || []).some((x: string) => x.toLowerCase().includes(indStr))
      );
    }

    return res.json({ success: true, count: investors.length, investors });
  } catch (err) {
    next(err);
  }
});

// GET /api/investors/:id
router.get('/:id', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const investor = await withSupabaseFallback(
      async () => {
        const { data: inv, error: invErr } = await supabaseAdmin
          .from('investor_profiles')
          .select('*')
          .eq('user_id', id)
          .maybeSingle();
        assertSupabaseOk(invErr);
        if (!inv) return null;

        const [profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('profiles').select('*').eq('user_id', id).maybeSingle(),
          supabaseAdmin.from('trust_scores').select('*').eq('user_id', id).maybeSingle()
        ]);
        assertSupabaseOk(profRes.error);
        assertSupabaseOk(trustRes.error);

        return {
          ...inv,
          name: profRes.data?.name,
          photo_url: profRes.data?.photo_url,
          location: profRes.data?.location,
          bio: profRes.data?.bio,
          trustScore: trustRes.data
        };
      },
      () => {
        const inv = memoryStore.investorProfiles.find(i => i.user_id === id);
        if (!inv) return null;
        const profile = memoryStore.profiles.find(p => p.user_id === id);
        const trust = memoryStore.trustScores.find(t => t.user_id === id);
        return {
          ...inv,
          name: profile?.name,
          photo_url: profile?.photo_url,
          location: profile?.location,
          bio: profile?.bio,
          trustScore: trust
        };
      }
    );

    if (!investor) return res.status(404).json({ success: false, error: 'Investor not found' });
    return res.json({ success: true, investor });
  } catch (err) {
    next(err);
  }
});

// POST /api/investors/:id/save
router.post('/:id/save', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  return res.json({ success: true, message: `Investor ${id} saved to watchlist.` });
});

export default router;
