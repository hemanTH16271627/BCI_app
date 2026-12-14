export type UserRole = 'entrepreneur' | 'investor' | 'resource_provider' | 'job_seeker' | 'admin';

export type TrustTier = 'Basic' | 'Verified' | 'Trusted' | 'Elite';

export interface User {
  id: string;
  role: UserRole;
  email: string;
  phone?: string;
}

export interface Profile {
  user_id: string;
  name: string;
  photo_url?: string;
  location: string;
  bio?: string;
  role_data?: any;
}

export interface TrustScore {
  score: number;
  tier: TrustTier;
  last_calculated?: string;
}

export interface BusinessIdea {
  id: string;
  owner_id: string;
  title: string;
  category: string;
  stage: 'idea' | 'MVP' | 'growth' | 'scale';
  status: string;
  views_count: number;
  details: {
    problem?: string;
    solution?: string;
    business_model?: string;
    required_investment?: string;
    expected_revenue?: string;
    expected_profit?: string;
    pitch_deck_url?: string;
    resources_needed?: string[];
    team_needed?: string[];
  };
  owner?: {
    name: string;
    location: string;
    photo_url?: string;
    trustScore: TrustScore;
  };
}

export interface InvestorProfile {
  user_id: string;
  name?: string;
  photo_url?: string;
  location?: string;
  bio?: string;
  min_investment: number;
  max_investment: number;
  industries: string[];
  locations: string[];
  risk_appetite: string;
  portfolio_summary?: string;
  trustScore?: TrustScore;
}

export interface ResourceListing {
  id: string;
  provider_id: string;
  type: string;
  title: string;
  location: string;
  status: string;
  details: {
    description?: string;
    quantity?: string;
    price_terms?: string;
    photos?: string[];
  };
  provider?: {
    id: string;
    name: string;
    photo_url?: string;
    trustScore?: TrustScore;
  };
}

export interface JobListing {
  id: string;
  poster_id: string;
  title: string;
  skills: string[];
  status: string;
  details: {
    description?: string;
    location?: string;
    salary_min?: number;
    salary_max?: number;
    job_type?: string;
  };
  poster?: {
    name: string;
    photo_url?: string;
  };
}

export interface JobSeeker {
  user_id: string;
  name?: string;
  photo_url?: string;
  location?: string;
  bio?: string;
  skills: string[];
  resume_url?: string;
  availability: string;
  min_salary?: number;
  max_salary?: number;
  preference: string;
  trustScore?: TrustScore;
}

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

export interface DealRoom {
  id: string;
  conversation_id: string;
  business_id?: string;
  parties: string[];
  status: 'draft' | 'negotiating' | 'agreed' | 'signed' | 'cancelled';
  terms: {
    investment_amount?: string;
    equity_percentage?: string;
    valuation_cap?: string;
    nda_signed?: boolean;
    documents?: { title: string; url: string }[];
  };
}

export interface DealMilestone {
  id: string;
  deal_room_id: string;
  title: string;
  deadline?: string;
  assigned_to?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
}
