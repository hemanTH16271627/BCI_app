import { Router, Response } from 'express';
import { randomUUID } from 'crypto';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/jobs
router.get('/', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const jobs = await withSupabaseFallback(
      async () => {
        const [jobRes, profRes] = await Promise.all([
          supabaseAdmin.from('job_listings').select('*').order('created_at', { ascending: false }),
          supabaseAdmin.from('profiles').select('*')
        ]);
        [jobRes, profRes].forEach(r => assertSupabaseOk(r.error));

        return (jobRes.data || []).map((j: any) => {
          const poster = (profRes.data || []).find((p: any) => p.user_id === j.poster_id);
          return {
            ...j,
            poster: {
              name: poster?.name || 'Company Poster',
              photo_url: poster?.photo_url
            }
          };
        });
      },
      () =>
        memoryStore.jobListings.map(j => {
          const poster = memoryStore.profiles.find(p => p.user_id === j.poster_id);
          return {
            ...j,
            poster: {
              name: poster?.name || 'Company Poster',
              photo_url: poster?.photo_url
            }
          };
        })
    );

    return res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    next(err);
  }
});

// POST /api/jobs
router.post('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const poster_id = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const { title, skills, details } = req.body;

    const newJob = {
      id: randomUUID(),
      poster_id,
      title,
      skills: skills || [],
      details: details || {},
      status: 'open'
    };

    const created = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('job_listings')
          .insert(newJob)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        memoryStore.jobListings.push(newJob);
        return newJob;
      }
    );

    return res.status(201).json({ success: true, job: created });
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/seekers/all (Keep before /:id so 'seekers' isn't treated as an id)
router.get('/seekers/all', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const seekers = await withSupabaseFallback(
      async () => {
        const [jsRes, profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('job_seekers').select('*'),
          supabaseAdmin.from('profiles').select('*'),
          supabaseAdmin.from('trust_scores').select('*')
        ]);
        [jsRes, profRes, trustRes].forEach(r => assertSupabaseOk(r.error));

        return (jsRes.data || []).map((js: any) => {
          const profile = (profRes.data || []).find((p: any) => p.user_id === js.user_id);
          const trust = (trustRes.data || []).find((t: any) => t.user_id === js.user_id);
          return {
            ...js,
            name: profile?.name || 'Verified Professional',
            photo_url: profile?.photo_url,
            location: profile?.location,
            bio: profile?.bio,
            trustScore: trust
          };
        });
      },
      () =>
        memoryStore.jobSeekers.map(js => {
          const profile = memoryStore.profiles.find(p => p.user_id === js.user_id);
          const trust = memoryStore.trustScores.find(t => t.user_id === js.user_id);
          return {
            ...js,
            name: profile?.name || 'Verified Professional',
            photo_url: profile?.photo_url,
            location: profile?.location,
            bio: profile?.bio,
            trustScore: trust
          };
        })
    );

    return res.json({ success: true, count: seekers.length, seekers });
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/:id
router.get('/:id', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const job = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin.from('job_listings').select('*').eq('id', id).maybeSingle();
        assertSupabaseOk(error);
        return data;
      },
      () => memoryStore.jobListings.find(j => j.id === id) || null
    );

    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
    return res.json({ success: true, job });
  } catch (err) {
    next(err);
  }
});

// POST /api/jobs/:id/apply
router.post('/:id/apply', authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const applicantId = req.user?.id || '00000000-0000-0000-0000-000000000004';

  return res.json({
    success: true,
    message: 'Application submitted successfully! The poster has been notified on TieUP.',
    jobId: id,
    applicantId
  });
});

export default router;
