import { Router, Response } from 'express';
import { randomUUID } from 'crypto';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/conversations
router.get('/conversations', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';

    const enriched = await withSupabaseFallback(
      async () => {
        const [convRes, profRes, msgRes] = await Promise.all([
          supabaseAdmin.from('conversations').select('*').contains('participants', [userId]),
          supabaseAdmin.from('profiles').select('*'),
          supabaseAdmin.from('messages').select('*').order('created_at', { ascending: true })
        ]);
        [convRes, profRes, msgRes].forEach(r => assertSupabaseOk(r.error));

        return (convRes.data || []).map((conv: any) => {
          const otherParticipantId =
            (conv.participants || []).find((p: string) => p !== userId) || conv.participants?.[0];
          const partnerProfile = (profRes.data || []).find((p: any) => p.user_id === otherParticipantId);
          const convMsgs = (msgRes.data || []).filter((m: any) => m.conversation_id === conv.id);
          const lastMsg = convMsgs.slice(-1)[0] || null;

          return {
            ...conv,
            partner: {
              id: otherParticipantId,
              name: partnerProfile?.name || 'Platform User',
              photo_url: partnerProfile?.photo_url
            },
            lastMessage: lastMsg
          };
        });
      },
      () => {
        const userConvs = memoryStore.conversations.filter(c => c.participants.includes(userId));
        return userConvs.map(conv => {
          const otherParticipantId = conv.participants.find(p => p !== userId) || conv.participants[0];
          const partnerProfile = memoryStore.profiles.find(p => p.user_id === otherParticipantId);
          const lastMsg = memoryStore.messages.filter(m => m.conversation_id === conv.id).slice(-1)[0];
          return {
            ...conv,
            partner: {
              id: otherParticipantId,
              name: partnerProfile?.name || 'Platform User',
              photo_url: partnerProfile?.photo_url
            },
            lastMessage: lastMsg || null
          };
        });
      }
    );

    return res.json({ success: true, conversations: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/conversations
router.post('/conversations', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const { participantId, title } = req.body;

    const conv = await withSupabaseFallback(
      async () => {
        const { data: existing, error: findErr } = await supabaseAdmin
          .from('conversations')
          .select('*')
          .contains('participants', [userId, participantId]);
        assertSupabaseOk(findErr);

        if (existing && existing.length > 0) {
          return existing[0];
        }

        const { data: created, error: createErr } = await supabaseAdmin
          .from('conversations')
          .insert({
            id: randomUUID(),
            type: '1:1',
            participants: [userId, participantId],
            title: title || 'New TieUP Conversation'
          })
          .select()
          .single();
        assertSupabaseOk(createErr);
        return created;
      },
      () => {
        let existing = memoryStore.conversations.find(
          c => c.participants.includes(userId) && c.participants.includes(participantId)
        );
        if (!existing) {
          existing = {
            id: randomUUID(),
            type: '1:1',
            participants: [userId, participantId],
            title: title || 'New TieUP Conversation',
            created_at: new Date().toISOString()
          };
          memoryStore.conversations.push(existing);
        }
        return existing;
      }
    );

    return res.json({ success: true, conversation: conv });
  } catch (err) {
    next(err);
  }
});

// GET /api/conversations/:id/messages
router.get('/conversations/:id/messages', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;

    const enriched = await withSupabaseFallback(
      async () => {
        const [msgRes, profRes] = await Promise.all([
          supabaseAdmin
            .from('messages')
            .select('*')
            .eq('conversation_id', id)
            .order('created_at', { ascending: true }),
          supabaseAdmin.from('profiles').select('*')
        ]);
        [msgRes, profRes].forEach(r => assertSupabaseOk(r.error));

        return (msgRes.data || []).map((m: any) => {
          const sender = (profRes.data || []).find((p: any) => p.user_id === m.sender_id);
          return {
            ...m,
            senderName: sender?.name || 'User',
            senderPhoto: sender?.photo_url
          };
        });
      },
      () => {
        const msgs = memoryStore.messages.filter(m => m.conversation_id === id);
        return msgs.map(m => {
          const sender = memoryStore.profiles.find(p => p.user_id === m.sender_id);
          return {
            ...m,
            senderName: sender?.name || 'User',
            senderPhoto: sender?.photo_url
          };
        });
      }
    );

    return res.json({ success: true, messages: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/conversations/:id/messages
router.post('/conversations/:id/messages', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const sender_id = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const { content, file_url, type } = req.body;

    const newMsg = {
      id: randomUUID(),
      conversation_id: id,
      sender_id,
      content: content || '',
      file_url: file_url || null,
      type: type || 'text',
      created_at: new Date().toISOString()
    };

    const created = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin
          .from('messages')
          .insert(newMsg)
          .select()
          .single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        memoryStore.messages.push(newMsg);
        return newMsg;
      }
    );

    return res.status(201).json({ success: true, message: created });
  } catch (err) {
    next(err);
  }
});

// POST /api/conversations/:id/report
router.post('/conversations/:id/report', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const reporter_id = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const { reported_id, reason } = req.body;

    const report = {
      id: randomUUID(),
      reporter_id,
      reported_id: reported_id || '00000000-0000-0000-0000-000000000002',
      reason: reason || 'Inappropriate messaging behavior',
      status: 'pending',
      created_at: new Date().toISOString()
    };

    const created = await withSupabaseFallback(
      async () => {
        const { data, error } = await supabaseAdmin.from('reports').insert(report).select().single();
        assertSupabaseOk(error);
        return data;
      },
      () => {
        (memoryStore.reports as any[]).push(report);
        return report;
      }
    );

    return res.json({ success: true, message: 'User report submitted to TieUP Moderation Team.', report: created });
  } catch (err) {
    next(err);
  }
});

export default router;
