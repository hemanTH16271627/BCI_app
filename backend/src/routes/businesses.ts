import { Router, Response } from 'express';
import { randomUUID } from 'crypto';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, requireRoles, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

function filterAndEnrichBusinesses(
  businesses: any[],
  profiles: any[],
  trustScores: any[],
  query: any
) {
  const { category, stage, search } = query;
  let results = [...businesses];

  if (category) {
    results = results.filter(b => b.category.toLowerCase() === (category as string).toLowerCase());
  }
  if (stage) {
    results = results.filter(b => b.stage.toLowerCase() === (stage as string).toLowerCase());
  }
  if (search) {
    const q = (search as string).toLowerCase();
    results = results.filter(
      b => b.title.toLowerCase().includes(q) || b.details?.problem?.toLowerCase().includes(q)
    );
  }

  return results.map(b => {
    const ownerProfile = profiles.find(p => p.user_id === b.owner_id);
    const trust = trustScores.find(t => t.user_id === b.owner_id) || { score: 50, tier: 'Verified' };
    return {
      ...b,
      owner: {
        name: ownerProfile?.name || 'Entrepreneur',
        location: ownerProfile?.location || 'India',
        photo_url: ownerProfile?.photo_url,
        trustScore: trust
      }
    };
  });
}

// GET /api/businesses
router.get('/', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const enriched = await withSupabaseFallback(
      async () => {
        const [bizRes, profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('business_ideas').select('*').order('created_at', { ascending: false }),
          supabaseAdmin.from('profiles').select('*'),
          supabaseAdmin.from('trust_scores').select('*')
        ]);
        [bizRes, profRes, trustRes].forEach(r => assertSupabaseOk(r.error));
        return filterAndEnrichBusinesses(bizRes.data || [], profRes.data || [], trustRes.data || [], req.query);
      },
      () =>
        filterAndEnrichBusinesses(
          memoryStore.businessIdeas,
          memoryStore.profiles,
          memoryStore.trustScores,
          req.query
        )
    );

    return res.json({ success: true, count: enriched.length, businesses: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/businesses
router.post('/', authenticateJWT, requireRoles('entrepreneur'), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const owner_id = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const { title, category, stage, details } = req.body;

    if (!title || !category || !stage) {
      return res.status(400).json({ success: false, error: 'Title, category, and stage are required' });
    }

    const newIdea = {
      id: randomUUID(),
      owner_id,
      title,
      category,
      stage,
      status: 'active',
      views_count: 1,
      details: details || {}
    };

    const created = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('business_ideas')
          .insert(newIdea)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        memoryStore.businessIdeas.push(newIdea);
        return newIdea;
      }
    );

    return res.status(201).json({ success: true, business: created });
  } catch (err) {
    next(err);
  }
});

// GET /api/businesses/:id
router.get('/:id', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const business = await withSupabaseFallback(
      async () => {
        const { data: biz, error: bizErr } = await supabaseAdmin
          .from('business_ideas')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        assertSupabaseOk(bizErr);
        if (!biz) return null;

        const nextViews = (biz.views_count || 0) + 1;
        await supabaseAdmin.from('business_ideas').update({ views_count: nextViews }).eq('id', id);

        const [profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('profiles').select('*').eq('user_id', biz.owner_id).maybeSingle(),
          supabaseAdmin.from('trust_scores').select('*').eq('user_id', biz.owner_id).maybeSingle()
        ]);
        assertSupabaseOk(profRes.error);
        assertSupabaseOk(trustRes.error);

        const ownerProfile = profRes.data;
        const trust = trustRes.data || { score: 50, tier: 'Verified' };

        return {
          ...biz,
          views_count: nextViews,
          owner: {
            id: biz.owner_id,
            name: ownerProfile?.name,
            photo_url: ownerProfile?.photo_url,
            location: ownerProfile?.location,
            bio: ownerProfile?.bio,
            trustScore: trust
          }
        };
      },
      () => {
        const biz = memoryStore.businessIdeas.find(b => b.id === id);
        if (!biz) return null;
        biz.views_count += 1;
        const ownerProfile = memoryStore.profiles.find(p => p.user_id === biz.owner_id);
        const trust = memoryStore.trustScores.find(t => t.user_id === biz.owner_id) || { score: 50, tier: 'Verified' };
        return {
          ...biz,
          owner: {
            id: biz.owner_id,
            name: ownerProfile?.name,
            photo_url: ownerProfile?.photo_url,
            location: ownerProfile?.location,
            bio: ownerProfile?.bio,
            trustScore: trust
          }
        };
      }
    );

    if (!business) {
      return res.status(404).json({ success: false, error: 'Business idea not found' });
    }

    return res.json({ success: true, business });
  } catch (err) {
    next(err);
  }
});

// PUT /api/businesses/:id
router.put('/:id', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const updated = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('business_ideas')
          .update({ ...req.body, updated_at: new Date().toISOString() })
          .eq('id', id)
          .select()
          .maybeSingle();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        const idx = memoryStore.businessIdeas.findIndex(b => b.id === id);
        if (idx === -1) return null;
        memoryStore.businessIdeas[idx] = { ...memoryStore.businessIdeas[idx], ...req.body };
        return memoryStore.businessIdeas[idx];
      }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Business idea not found' });
    }
    return res.json({ success: true, business: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/businesses/:id
router.delete('/:id', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const deleted = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('business_ideas')
          .delete()
          .eq('id', id)
          .select('id')
          .maybeSingle();
        assertSupabaseOk(error);
        return Boolean(data);
      },
      () => {
        const idx = memoryStore.businessIdeas.findIndex(b => b.id === id);
        if (idx === -1) return false;
        memoryStore.businessIdeas.splice(idx, 1);
        return true;
      }
    );

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Business idea not found' });
    }
    return res.json({ success: true, message: 'Business idea deleted' });
  } catch (err) {
    next(err);
  }
});

// POST /api/businesses/:id/interest
router.post('/:id/interest', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const investorId = req.user?.id || '00000000-0000-0000-0000-000000000002';

    const result = await withSupabaseFallback(
      async () => {
        const { data: biz, error: bizErr } = await supabaseAdmin
          .from('business_ideas')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        assertSupabaseOk(bizErr);
        if (!biz) return null;

        const { data: existingConvs, error: convFindErr } = await supabaseAdmin
          .from('conversations')
          .select('*')
          .contains('participants', [investorId, biz.owner_id]);
        assertSupabaseOk(convFindErr);

        let conv = (existingConvs || [])[0];
        if (!conv) {
          const { data: createdConv, error: convCreateErr } = await supabaseAdmin
            .from('conversations')
            .insert({
              id: randomUUID(),
              type: '1:1',
              participants: [investorId, biz.owner_id],
              title: `Deal Room Interest: ${biz.title}`
            })
            .select()
            .single();
          assertSupabaseOk(convCreateErr);
          conv = createdConv;
        }

        const { data: dealRoom, error: drErr } = await supabaseAdmin
          .from('deal_rooms')
          .insert({
            id: randomUUID(),
            conversation_id: conv.id,
            business_id: biz.id,
            parties: [investorId, biz.owner_id],
            status: 'draft',
            terms: {
              investment_amount: biz.details?.required_investment || 'To be negotiated',
              equity_percentage: 'TBD',
              valuation_cap: '₹20,00,00,000',
              nda_signed: false,
              documents: []
            }
          })
          .select()
          .single();
        assertSupabaseOk(drErr);

        return { conversationId: conv.id, dealRoomId: dealRoom.id };
      },
      () => {
        const biz = memoryStore.businessIdeas.find(b => b.id === id);
        if (!biz) return null;

        let conv = memoryStore.conversations.find(
          c => c.participants.includes(investorId) && c.participants.includes(biz.owner_id)
        );
        if (!conv) {
          conv = {
            id: randomUUID(),
            type: '1:1',
            participants: [investorId, biz.owner_id],
            title: `Deal Room Interest: ${biz.title}`,
            created_at: new Date().toISOString()
          };
          memoryStore.conversations.push(conv);
        }

        const dealRoom = {
          id: randomUUID(),
          conversation_id: conv.id,
          business_id: biz.id,
          parties: [investorId, biz.owner_id],
          status: 'draft',
          terms: {
            investment_amount: biz.details.required_investment || 'To be negotiated',
            equity_percentage: 'TBD',
            valuation_cap: '₹20,00,00,000',
            nda_signed: false,
            documents: []
          }
        };
        memoryStore.dealRooms.push(dealRoom);
        return { conversationId: conv.id, dealRoomId: dealRoom.id };
      }
    );

    if (!result) {
      return res.status(404).json({ success: false, error: 'Business idea not found' });
    }

    return res.json({
      success: true,
      message: 'Interest registered successfully! Deal Room created in draft state.',
      ...result
    });
  } catch (err) {
    next(err);
  }
});

export default router;
