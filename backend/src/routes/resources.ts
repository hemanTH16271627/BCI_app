import { Router, Response } from 'express';
import { randomUUID } from 'crypto';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, requireRoles, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/resources
router.get('/', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { type } = req.query;

    let listings = await withSupabaseFallback(
      async () => {
        const [resRes, profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('resource_listings').select('*').order('created_at', { ascending: false }),
          supabaseAdmin.from('profiles').select('*'),
          supabaseAdmin.from('trust_scores').select('*')
        ]);
        [resRes, profRes, trustRes].forEach(r => assertSupabaseOk(r.error));

        return (resRes.data || []).map((resItem: any) => {
          const providerProfile = (profRes.data || []).find((p: any) => p.user_id === resItem.provider_id);
          const trust = (trustRes.data || []).find((t: any) => t.user_id === resItem.provider_id) || {
            score: 65,
            tier: 'Trusted'
          };
          return {
            ...resItem,
            provider: {
              id: resItem.provider_id,
              name: providerProfile?.name || 'Resource Provider',
              photo_url: providerProfile?.photo_url,
              trustScore: trust
            }
          };
        });
      },
      () =>
        memoryStore.resourceListings.map(resItem => {
          const providerProfile = memoryStore.profiles.find(p => p.user_id === resItem.provider_id);
          const trust = memoryStore.trustScores.find(t => t.user_id === resItem.provider_id) || {
            score: 65,
            tier: 'Trusted'
          };
          return {
            ...resItem,
            provider: {
              id: resItem.provider_id,
              name: providerProfile?.name || 'Resource Provider',
              photo_url: providerProfile?.photo_url,
              trustScore: trust
            }
          };
        })
    );

    if (type) {
      listings = listings.filter((r: any) => r.type.toLowerCase() === (type as string).toLowerCase());
    }

    return res.json({ success: true, count: listings.length, resources: listings });
  } catch (err) {
    next(err);
  }
});

// POST /api/resources
router.post('/', authenticateJWT, requireRoles('resource_provider', 'admin'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const provider_id = req.user?.id || '00000000-0000-0000-0000-000000000003';
    const { type, title, location, details } = req.body;

    if (!type || !title || !location) {
      return res.status(400).json({ success: false, error: 'Type, title, and location are required' });
    }

    const newResource = {
      id: randomUUID(),
      provider_id,
      type,
      title,
      location,
      details: details || {},
      status: 'available'
    };

    const created = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('resource_listings')
          .insert(newResource)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        memoryStore.resourceListings.push(newResource);
        return newResource;
      }
    );

    return res.status(201).json({ success: true, resource: created });
  } catch (err) {
    next(err);
  }
});

// GET /api/resources/:id
router.get('/:id', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const resource = await withSupabaseFallback(
      async () => {
        const { data: item, error: itemErr } = await supabaseAdmin
          .from('resource_listings')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        assertSupabaseOk(itemErr);
        if (!item) return null;

        const [profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('profiles').select('*').eq('user_id', item.provider_id).maybeSingle(),
          supabaseAdmin.from('trust_scores').select('*').eq('user_id', item.provider_id).maybeSingle()
        ]);
        assertSupabaseOk(profRes.error);
        assertSupabaseOk(trustRes.error);

        return {
          ...item,
          provider: {
            name: profRes.data?.name,
            photo_url: profRes.data?.photo_url,
            location: profRes.data?.location,
            trustScore: trustRes.data
          }
        };
      },
      () => {
        const item = memoryStore.resourceListings.find(r => r.id === id);
        if (!item) return null;
        const providerProfile = memoryStore.profiles.find(p => p.user_id === item.provider_id);
        const trust = memoryStore.trustScores.find(t => t.user_id === item.provider_id);
        return {
          ...item,
          provider: {
            name: providerProfile?.name,
            photo_url: providerProfile?.photo_url,
            location: providerProfile?.location,
            trustScore: trust
          }
        };
      }
    );

    if (!resource) return res.status(404).json({ success: false, error: 'Resource listing not found' });
    return res.json({ success: true, resource });
  } catch (err) {
    next(err);
  }
});

// PUT /api/resources/:id
router.put('/:id', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const updated = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('resource_listings')
          .update({ ...req.body, updated_at: new Date().toISOString() })
          .eq('id', id)
          .select()
          .maybeSingle();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        const idx = memoryStore.resourceListings.findIndex(r => r.id === id);
        if (idx === -1) return null;
        memoryStore.resourceListings[idx] = { ...memoryStore.resourceListings[idx], ...req.body };
        return memoryStore.resourceListings[idx];
      }
    );

    if (!updated) return res.status(404).json({ success: false, error: 'Listing not found' });
    return res.json({ success: true, resource: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/resources/:id
router.delete('/:id', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const deleted = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('resource_listings')
          .delete()
          .eq('id', id)
          .select('id')
          .maybeSingle();
        assertSupabaseOk(error);
        return Boolean(data);
      },
      () => {
        const idx = memoryStore.resourceListings.findIndex(r => r.id === id);
        if (idx === -1) return false;
        memoryStore.resourceListings.splice(idx, 1);
        return true;
      }
    );

    if (!deleted) return res.status(404).json({ success: false, error: 'Listing not found' });
    return res.json({ success: true, message: 'Resource listing deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
