import { Router, Response } from 'express';
import { generateClaudeResponse } from '../services/claudeService';
import { aiRateLimiter } from '../middleware/rateLimiter';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// POST /api/ai/chat
router.post('/chat', authenticateJWT, aiRateLimiter, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { prompt, context } = req.body;
    const userRole = req.user?.role || 'entrepreneur';

    if (!prompt) {
      return res.status(400).json({ success: false, error: 'Prompt is required' });
    }

    const reply = await generateClaudeResponse({
      userRole,
      prompt,
      context
    });

    return res.json({
      success: true,
      role: userRole,
      reply
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ai/evaluate-idea
router.post('/evaluate-idea', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const { title, problem, solution, category } = req.body;
  const userRole = req.user?.role || 'entrepreneur';

  const evalPrompt = `Please evaluate the following business idea on TieUP:
Title: ${title || 'Smart Startup'}
Category: ${category || 'Tech'}
Problem: ${problem || 'N/A'}
Solution: ${solution || 'N/A'}
Provide: (1) Strengths, (2) Risks & Gaps, (3) Pitch Deck Recommendations, (4) Investor Readiness Score.`;

  const evaluation = await generateClaudeResponse({ userRole, prompt: evalPrompt });
  return res.json({ success: true, evaluation });
});

// POST /api/ai/generate-plan
router.post('/generate-plan', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const { businessId, milestoneGoal } = req.body;
  const userRole = req.user?.role || 'entrepreneur';

  const planPrompt = `Generate a 90-day milestone execution plan for business ID ${businessId || 'Idea'} to achieve goal: "${milestoneGoal || 'Product Market Fit'}".`;
  const plan = await generateClaudeResponse({ userRole, prompt: planPrompt });

  return res.json({ success: true, plan });
});

export default router;
