import { Router, Response } from 'express';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { generateMatchesForUser } from '../services/matchingEngine';
import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';

const router = Router();

// GET /api/matches (Personalized matches for active user)
router.get('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';
    const matches = await generateMatchesForUser(userId);
    return res.json({ success: true, count: matches.length, matches });
  } catch (err) {
    next(err);
  }
});

// POST /api/matches/:id/action (accept, reject, save)
router.post('/:id/action', authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'accept' | 'reject' | 'save'
    const nextStatus = action === 'accept' ? 'accepted' : action === 'reject' ? 'rejected' : 'saved';

    await withSupabaseFallback(
      async () => {
        const { error } = await supabaseAdmin.from('matches').update({ status: nextStatus }).eq('id', id);
        if (error && error.code !== '22P02') {
          assertSupabaseOk(error);
        }
      },
      () => {
        const matchIndex = memoryStore.matches.findIndex(m => m.id === id);
        if (matchIndex >= 0) {
          memoryStore.matches[matchIndex].status = nextStatus;
        }
      }
    );

    return res.json({
      success: true,
      message: `Match status updated to ${action}.`,
      matchId: id
    });
  } catch (err) {
    next(err);
  }
});

export default router;
