import { Router, Response } from 'express';
import { randomUUID } from 'crypto';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// POST /api/deal-rooms
router.post('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { conversation_id, business_id, parties, terms } = req.body;
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';

    const newDealRoom = {
      id: randomUUID(),
      conversation_id: conversation_id || '40000000-0000-0000-0000-000000000001',
      business_id: business_id || '10000000-0000-0000-0000-000000000001',
      parties: parties || [userId, '00000000-0000-0000-0000-000000000002'],
      status: 'draft',
      terms: terms || {
        investment_amount: '₹5,00,00,000',
        equity_percentage: '15%',
        nda_signed: true,
        documents: []
      }
    };

    const created = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('deal_rooms')
          .insert(newDealRoom)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        memoryStore.dealRooms.push(newDealRoom);
        return newDealRoom;
      }
    );

    return res.status(201).json({ success: true, dealRoom: created });
  } catch (err) {
    next(err);
  }
});

// GET /api/deal-rooms/:id
router.get('/:id', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;

    const payload = await withSupabaseFallback(
      async () => {
        const { data: dealRoom, error: drErr } = await supabaseAdmin
          .from('deal_rooms')
          .select('*')
          .or(`id.eq.${id},conversation_id.eq.${id}`)
          .limit(1)
          .maybeSingle();
        assertSupabaseOk(drErr);
        if (!dealRoom) return null;

        const [msRes, bizRes, profRes, trustRes] = await Promise.all([
          supabaseAdmin.from('deal_milestones').select('*').eq('deal_room_id', dealRoom.id),
          dealRoom.business_id
            ? supabaseAdmin.from('business_ideas').select('*').eq('id', dealRoom.business_id).maybeSingle()
            : Promise.resolve({ data: null, error: null }),
          supabaseAdmin.from('profiles').select('*').in('user_id', dealRoom.parties || []),
          supabaseAdmin.from('trust_scores').select('*').in('user_id', dealRoom.parties || [])
        ]);

        [msRes, bizRes, profRes, trustRes].forEach(r => assertSupabaseOk(r.error));

        const partyProfiles = (dealRoom.parties || []).map((pId: string) => {
          const p = (profRes.data || []).find((prof: any) => prof.user_id === pId);
          const trust = (trustRes.data || []).find((t: any) => t.user_id === pId);
          return { id: pId, name: p?.name, photo_url: p?.photo_url, trustScore: trust };
        });

        return {
          dealRoom,
          business: bizRes.data || null,
          milestones: msRes.data || [],
          parties: partyProfiles
        };
      },
      () => {
        const dealRoom = memoryStore.dealRooms.find(d => d.id === id || d.conversation_id === id);
        if (!dealRoom) return null;

        const milestones = memoryStore.dealMilestones.filter(m => m.deal_room_id === dealRoom.id);
        const biz = memoryStore.businessIdeas.find(b => b.id === dealRoom.business_id);
        const partyProfiles = dealRoom.parties.map(pId => {
          const p = memoryStore.profiles.find(prof => prof.user_id === pId);
          const trust = memoryStore.trustScores.find(t => t.user_id === pId);
          return { id: pId, name: p?.name, photo_url: p?.photo_url, trustScore: trust };
        });

        return {
          dealRoom,
          business: biz || null,
          milestones,
          parties: partyProfiles
        };
      }
    );

    if (!payload) {
      return res.status(404).json({ success: false, error: 'Deal Room not found' });
    }

    return res.json({ success: true, ...payload });
  } catch (err) {
    next(err);
  }
});

// PUT /api/deal-rooms/:id/terms
router.put('/:id/terms', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const { terms, status } = req.body;

    const updated = await withSupabaseFallback(
      async () => {
        const { data: current, error: getErr } = await supabaseAdmin
          .from('deal_rooms')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        assertSupabaseOk(getErr);
        if (!current) return null;

        const { data, error } = await supabaseAdmin
          .from('deal_rooms')
          .update({
            terms: { ...(current.terms || {}), ...terms },
            status: status || current.status,
            updated_at: new Date().toISOString()
          })
          .eq('id', id)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        const idx = memoryStore.dealRooms.findIndex(d => d.id === id);
        if (idx === -1) return null;
        memoryStore.dealRooms[idx].terms = { ...memoryStore.dealRooms[idx].terms, ...terms };
        if (status) memoryStore.dealRooms[idx].status = status;
        return memoryStore.dealRooms[idx];
      }
    );

    if (!updated) return res.status(404).json({ success: false, error: 'Deal Room not found' });
    return res.json({ success: true, dealRoom: updated });
  } catch (err) {
    next(err);
  }
});

// POST /api/deal-rooms/:id/milestones
router.post('/:id/milestones', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const { title, deadline, assigned_to } = req.body;

    const newMilestone = {
      id: randomUUID(),
      deal_room_id: id,
      title: title || 'Milestone Task',
      deadline: deadline || '2026-12-31',
      assigned_to: assigned_to || req.user?.id,
      status: 'pending'
    };

    const created = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('deal_milestones')
          .insert(newMilestone)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        memoryStore.dealMilestones.push(newMilestone);
        return newMilestone;
      }
    );

    return res.status(201).json({ success: true, milestone: created });
  } catch (err) {
    next(err);
  }
});

// PUT /api/deal-rooms/:id/milestones/:milestoneId
router.put('/:id/milestones/:milestoneId', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { milestoneId } = req.params;
    const { status } = req.body;

    const updated = await withSupabaseFallback(
      async () => {
        const { data: current, error: getErr } = await supabaseAdmin
          .from('deal_milestones')
          .select('*')
          .eq('id', milestoneId)
          .maybeSingle();
        assertSupabaseOk(getErr);
        if (!current) return null;

        const { data, error } = await supabaseAdmin
          .from('deal_milestones')
          .update({ status: status || current.status })
          .eq('id', milestoneId)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        const ms = memoryStore.dealMilestones.find(m => m.id === milestoneId);
        if (!ms) return null;
        ms.status = status || ms.status;
        return ms;
      }
    );

    if (!updated) return res.status(404).json({ success: false, error: 'Milestone not found' });
    return res.json({ success: true, milestone: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
