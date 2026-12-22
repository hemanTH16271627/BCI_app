import { memoryStore, supabaseAdmin, isSupabaseConfigured, assertSupabaseOk } from './supabase';

export async function seedSupabaseFromMemoryStore() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured');
  }

  // Upsert core tables in foreign-key dependency order
  const steps: Array<{ table: string; rows: any[]; onConflict: string }> = [
    { table: 'users', rows: memoryStore.users, onConflict: 'id' },
    { table: 'profiles', rows: memoryStore.profiles, onConflict: 'user_id' },
    { table: 'verification_levels', rows: memoryStore.verificationLevels, onConflict: 'id' },
    { table: 'trust_scores', rows: memoryStore.trustScores, onConflict: 'user_id' },
    { table: 'business_ideas', rows: memoryStore.businessIdeas, onConflict: 'id' },
    { table: 'investor_profiles', rows: memoryStore.investorProfiles, onConflict: 'user_id' },
    { table: 'resource_listings', rows: memoryStore.resourceListings, onConflict: 'id' },
    { table: 'job_listings', rows: memoryStore.jobListings, onConflict: 'id' },
    { table: 'job_seekers', rows: memoryStore.jobSeekers, onConflict: 'user_id' },
    { table: 'matches', rows: memoryStore.matches, onConflict: 'id' },
    { table: 'conversations', rows: memoryStore.conversations, onConflict: 'id' },
    { table: 'messages', rows: memoryStore.messages, onConflict: 'id' },
    { table: 'deal_rooms', rows: memoryStore.dealRooms, onConflict: 'id' },
    { table: 'deal_milestones', rows: memoryStore.dealMilestones, onConflict: 'id' }
  ];

  for (const step of steps) {
    if (!step.rows.length) continue;
    const { error } = await supabaseAdmin
      .from(step.table)
      .upsert(step.rows, { onConflict: step.onConflict });
    assertSupabaseOk(error);
  }
}

if (require.main === module) {
  seedSupabaseFromMemoryStore()
    .then(() => {
      console.log('[SEED] Successfully seeded Supabase tables with HEMANTH PANUGANTI, ideas, investors, resources, jobs, chat, and deal rooms.');
      process.exit(0);
    })
    .catch(err => {
      console.error('[SEED] Failed:', err);
      process.exit(1);
    });
}
