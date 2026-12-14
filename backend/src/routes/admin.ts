import { Router, Response } from 'express';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, requireRoles, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/admin/users
router.get('/users', authenticateJWT, requireRoles('admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const usersWithProfiles = await withSupabaseFallback(
      async () => {
        const [usersRes, profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('users').select('*'),
          supabaseAdmin.from('profiles').select('*'),
          supabaseAdmin.from('trust_scores').select('*')
        ]);
        [usersRes, profRes, trustRes].forEach(r => assertSupabaseOk(r.error));

        return (usersRes.data || []).map((u: any) => {
          const prof = (profRes.data || []).find((p: any) => p.user_id === u.id);
          const trust = (trustRes.data || []).find((t: any) => t.user_id === u.id);
          return {
            ...u,
            name: prof?.name,
            location: prof?.location,
            trustScore: trust
          };
        });
      },
      () =>
        memoryStore.users.map(u => {
          const prof = memoryStore.profiles.find(p => p.user_id === u.id);
          const trust = memoryStore.trustScores.find(t => t.user_id === u.id);
          return {
            ...u,
            name: prof?.name,
            location: prof?.location,
            trustScore: trust
          };
        })
    );

    return res.json({ success: true, count: usersWithProfiles.length, users: usersWithProfiles });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/verification-queue
router.get('/verification-queue', authenticateJWT, requireRoles('admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const enriched = await withSupabaseFallback(
      async () => {
        const [verRes, profRes, usersRes] = await Promise.all([
          supabaseAdmin.from('verification_levels').select('*').eq('status', 'pending'),
          supabaseAdmin.from('profiles').select('*'),
          supabaseAdmin.from('users').select('*')
        ]);
        [verRes, profRes, usersRes].forEach(r => assertSupabaseOk(r.error));

        return (verRes.data || []).map((item: any) => {
          const profile = (profRes.data || []).find((p: any) => p.user_id === item.user_id);
          const user = (usersRes.data || []).find((u: any) => u.id === item.user_id);
          return {
            ...item,
            userName: profile?.name || 'User',
            userEmail: user?.email,
            userRole: user?.role
          };
        });
      },
      () => {
        const pending = memoryStore.verificationLevels.filter(v => v.status === 'pending');
        return pending.map(item => {
          const profile = memoryStore.profiles.find(p => p.user_id === item.user_id);
          const user = memoryStore.users.find(u => u.id === item.user_id);
          return {
            ...item,
            userName: profile?.name || 'User',
            userEmail: user?.email,
            userRole: user?.role
          };
        });
      }
    );

    return res.json({ success: true, queue: enriched });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/verification/:id
router.put('/verification/:id', authenticateJWT, requireRoles('admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const found = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('verification_levels')
          .update({
            status,
            verified_at: status === 'verified' ? new Date().toISOString() : null,
            notes
          })
          .eq('id', id)
          .select()
          .maybeSingle();
        assertSupabaseOk(error);
        return Boolean(data);
      },
      () => {
        const item = memoryStore.verificationLevels.find(v => v.id === id);
        if (!item) return false;
        item.status = status;
        item.verified_at = status === 'verified' ? new Date().toISOString() : undefined;
        item.notes = notes;
        return true;
      }
    );

    if (!found) return res.status(404).json({ success: false, error: 'Verification item not found' });
    return res.json({ success: true, message: `Verification status updated to ${status}` });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reports
router.get('/reports', authenticateJWT, requireRoles('admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const reports = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin.from('reports').select('*').order('created_at', { ascending: false });
        assertSupabaseOk(error);
        return data || [];
      },
      () => memoryStore.reports
    );

    return res.json({ success: true, reports });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/analytics
router.get('/analytics', authenticateJWT, requireRoles('admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const analytics = await withSupabaseFallback(
      async () => {
        const [usersRes, bizRes, drRes, repRes, trustRes] = await Promise.all([
          supabaseAdmin.from('users').select('role'),
          supabaseAdmin.from('business_ideas').select('id', { count: 'exact', head: true }),
          supabaseAdmin.from('deal_rooms').select('id', { count: 'exact', head: true }),
          supabaseAdmin.from('reports').select('id', { count: 'exact', head: true }),
          supabaseAdmin.from('trust_scores').select('score')
        ]);
        [usersRes, bizRes, drRes, repRes, trustRes].forEach(r => assertSupabaseOk(r.error));

        const users = usersRes.data || [];
        const scores = (trustRes.data || []).map((t: any) => Number(t.score) || 0);
        const trustAvg = scores.length
          ? Number((scores.reduce((a: number, b: number) => a + b, 0) / scores.length).toFixed(1))
          : 75.4;

        return {
          totalUsers: users.length,
          rolesBreakdown: {
            entrepreneurs: users.filter((u: any) => u.role === 'entrepreneur').length,
            investors: users.filter((u: any) => u.role === 'investor').length,
            resourceProviders: users.filter((u: any) => u.role === 'resource_provider').length,
            jobSeekers: users.filter((u: any) => u.role === 'job_seeker').length
          },
          activeBusinessIdeas: bizRes.count || 0,
          dealRoomsActive: drRes.count || 0,
          trustAvg,
          fraudFlagsCount: repRes.count || 0
        };
      },
      () => ({
        totalUsers: memoryStore.users.length,
        rolesBreakdown: {
          entrepreneurs: memoryStore.users.filter(u => u.role === 'entrepreneur').length,
          investors: memoryStore.users.filter(u => u.role === 'investor').length,
          resourceProviders: memoryStore.users.filter(u => u.role === 'resource_provider').length,
          jobSeekers: memoryStore.users.filter(u => u.role === 'job_seeker').length
        },
        activeBusinessIdeas: memoryStore.businessIdeas.length,
        dealRoomsActive: memoryStore.dealRooms.length,
        trustAvg: 75.4,
        fraudFlagsCount: memoryStore.reports.length
      })
    );

    return res.json({ success: true, analytics });
  } catch (err) {
    next(err);
  }
});

export default router;
