import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';

export interface TrustScoreResult {
  userId: string;
  score: number;
  tier: 'Basic' | 'Verified' | 'Trusted' | 'Elite';
  verificationCount: number;
  details: {
    verificationPoints: number;
    reviewPoints: number;
    dealPoints: number;
  };
}

function buildTrustResult(userId: string, verificationCount: number): TrustScoreResult {
  const verificationPoints = verificationCount * 10; // Up to 70 pts
  const reviewPoints = 15;
  const dealPoints = 10;

  let total = 10 + verificationPoints + reviewPoints + dealPoints;
  if (total > 100) total = 100;

  let tier: 'Basic' | 'Verified' | 'Trusted' | 'Elite' = 'Basic';
  if (total >= 85) tier = 'Elite';
  else if (total >= 65) tier = 'Trusted';
  else if (total >= 40) tier = 'Verified';

  return {
    userId,
    score: total,
    tier,
    verificationCount,
    details: {
      verificationPoints,
      reviewPoints,
      dealPoints
    }
  };
}

export async function computeTrustScore(userId: string): Promise<TrustScoreResult> {
  return withSupabaseFallback(
    async () => {
      const { data, error } = await supabaseAdmin
        .from('verification_levels')
        .select('id')
        .eq('user_id', userId)
        .eq('status', 'verified');
      assertSupabaseOk(error);

      const result = buildTrustResult(userId, (data || []).length);

      const { error: upsertErr } = await supabaseAdmin
        .from('trust_scores')
        .upsert(
          {
            user_id: userId,
            score: result.score,
            tier: result.tier,
            last_calculated: new Date().toISOString()
          },
          { onConflict: 'user_id' }
        );
      assertSupabaseOk(upsertErr);

      return result;
    },
    () => {
      const verifications = memoryStore.verificationLevels.filter(
        v => v.user_id === userId && v.status === 'verified'
      );
      const result = buildTrustResult(userId, verifications.length);

      const existingIndex = memoryStore.trustScores.findIndex(t => t.user_id === userId);
      if (existingIndex >= 0) {
        memoryStore.trustScores[existingIndex] = { user_id: userId, score: result.score, tier: result.tier };
      } else {
        memoryStore.trustScores.push({ user_id: userId, score: result.score, tier: result.tier });
      }
      return result;
    }
  );
}
