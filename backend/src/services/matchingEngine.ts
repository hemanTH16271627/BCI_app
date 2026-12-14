import { memoryStore, supabaseAdmin, withSupabaseFallback, assertSupabaseOk } from '../config/supabase';

export interface MatchItem {
  id: string;
  type: string;
  user_a_id: string;
  user_b_id: string;
  target_id?: string;
  reason: string;
  score: number;
  status: string;
  partnerProfile?: any;
  targetItem?: any;
}

function buildMatchesFromData(
  userId: string,
  users: any[],
  profiles: any[],
  investorProfiles: any[],
  businessIdeas: any[],
  resourceListings: any[],
  jobSeekers: any[],
  storedMatches: any[]
): MatchItem[] {
  const user = users.find(u => u.id === userId);
  if (!user) return storedMatches;

  const matches: MatchItem[] = [];

  if (user.role === 'entrepreneur') {
    investorProfiles.forEach(inv => {
      const invProfile = profiles.find(p => p.user_id === inv.user_id);
      const biz = businessIdeas.find(b => b.owner_id === userId);

      const industryMatch = biz && Array.isArray(inv.industries) && inv.industries.includes(biz.category);
      const score = industryMatch ? 92 : 75;
      const reason = `Matched because investor ${invProfile?.name || 'Investor'} focuses on ${biz?.category || 'AgriTech'} & has active fund deployment in your region.`;

      matches.push({
        id: `m_ent_inv_${inv.user_id}`,
        type: 'entrepreneur_investor',
        user_a_id: userId,
        user_b_id: inv.user_id,
        target_id: biz?.id,
        reason,
        score,
        status: 'suggested',
        partnerProfile: invProfile,
        targetItem: biz
      });
    });

    resourceListings.forEach(res => {
      const providerProfile = profiles.find(p => p.user_id === res.provider_id);
      matches.push({
        id: `m_ent_res_${res.id}`,
        type: 'entrepreneur_resource',
        user_a_id: userId,
        user_b_id: res.provider_id,
        target_id: res.id,
        reason: `Matched because ${providerProfile?.name || 'Provider'} offers ${res.title} matching your required logistics infrastructure.`,
        score: 86,
        status: 'suggested',
        partnerProfile: providerProfile,
        targetItem: res
      });
    });

    jobSeekers.forEach(js => {
      const jsProfile = profiles.find(p => p.user_id === js.user_id);
      matches.push({
        id: `m_ent_js_${js.user_id}`,
        type: 'entrepreneur_job',
        user_a_id: userId,
        user_b_id: js.user_id,
        reason: `Matched because ${jsProfile?.name} holds verified skills (${(js.skills || []).join(', ')}) required for your Tech Lead position.`,
        score: 90,
        status: 'suggested',
        partnerProfile: jsProfile
      });
    });
  } else if (user.role === 'investor') {
    businessIdeas.forEach(biz => {
      const ownerProfile = profiles.find(p => p.user_id === biz.owner_id);
      matches.push({
        id: `m_inv_biz_${biz.id}`,
        type: 'investor_opportunity',
        user_a_id: userId,
        user_b_id: biz.owner_id,
        target_id: biz.id,
        reason: `Matched opportunity: ${biz.title} is at ${biz.stage} stage in ${biz.category} requiring ${biz.details?.required_investment || 'funding'}.`,
        score: 95,
        status: 'suggested',
        partnerProfile: ownerProfile,
        targetItem: biz
      });
    });
  } else {
    storedMatches.forEach(m => matches.push(m));
  }

  return matches;
}

export async function generateMatchesForUser(userId: string): Promise<MatchItem[]> {
  return withSupabaseFallback(
    async () => {
      const [usersRes, profilesRes, invRes, bizRes, resRes, jsRes, matchesRes] = await Promise.all([
        supabaseAdmin.from('users').select('*'),
        supabaseAdmin.from('profiles').select('*'),
        supabaseAdmin.from('investor_profiles').select('*'),
        supabaseAdmin.from('business_ideas').select('*'),
        supabaseAdmin.from('resource_listings').select('*'),
        supabaseAdmin.from('job_seekers').select('*'),
        supabaseAdmin.from('matches').select('*')
      ]);

      [usersRes, profilesRes, invRes, bizRes, resRes, jsRes, matchesRes].forEach(r =>
        assertSupabaseOk(r.error)
      );

      return buildMatchesFromData(
        userId,
        usersRes.data || [],
        profilesRes.data || [],
        invRes.data || [],
        bizRes.data || [],
        resRes.data || [],
        jsRes.data || [],
        matchesRes.data || []
      );
    },
    () =>
      buildMatchesFromData(
        userId,
        memoryStore.users,
        memoryStore.profiles,
        memoryStore.investorProfiles,
        memoryStore.businessIdeas,
        memoryStore.resourceListings,
        memoryStore.jobSeekers,
        memoryStore.matches
      )
  );
}
