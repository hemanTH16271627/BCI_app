import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { hashAadhaarReference } from '../services/aadhaarService';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

function normalizeSupabaseUrl(rawUrl?: string): string {
  if (!rawUrl) return 'https://demo-TieUP.supabase.co';
  return rawUrl.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
}

const supabaseUrl = normalizeSupabaseUrl(process.env.SUPABASE_URL);
const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || 'demo-anon-key').trim();
const supabaseSecretKey = (
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  supabaseAnonKey
).trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('demo-TieUP') &&
    !supabaseUrl.includes('your-supabase-project') &&
    supabaseAnonKey !== 'demo-anon-key'
);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export function isSupabaseFallbackError(error: any): boolean {
  if (!error) return false;
  const code = String(error.code || '');
  const message = String(error.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    code === '42501' ||
    message.includes('could not find the table') ||
    message.includes('does not exist') ||
    message.includes('permission denied') ||
    message.includes('fetch failed')
  );
}

export async function withSupabaseFallback<T>(
  supabaseOp: () => Promise<T>,
  memoryOp: () => T | Promise<T>
): Promise<T> {
  if (!isSupabaseConfigured) {
    return memoryOp();
  }
  try {
    return await supabaseOp();
  } catch (err: any) {
    if (isSupabaseFallbackError(err)) {
      return memoryOp();
    }
    throw err;
  }
}

export function assertSupabaseOk(error: any): void {
  if (error) {
    throw error;
  }
}

export async function checkSupabaseHealth(): Promise<{
  configured: boolean;
  url: string;
  connected: boolean;
  tablesReady: boolean;
  mode: 'supabase' | 'memory_fallback';
  message?: string;
}> {
  if (!isSupabaseConfigured) {
    return {
      configured: false,
      url: supabaseUrl,
      connected: false,
      tablesReady: false,
      mode: 'memory_fallback',
      message: 'Supabase environment variables are not configured'
    };
  }

  try {
    const { error } = await supabaseAdmin.from('users').select('id').limit(1);
    if (!error) {
      return {
        configured: true,
        url: supabaseUrl,
        connected: true,
        tablesReady: true,
        mode: 'supabase'
      };
    }

    if (isSupabaseFallbackError(error)) {
      const isPerm = String(error.code || '') === '42501';
      return {
        configured: true,
        url: supabaseUrl,
        connected: true,
        tablesReady: false,
        mode: 'memory_fallback',
        message: isPerm
          ? 'Connected to Supabase, but service_role needs table privileges (run the GRANT statements at the end of supabase/schema.sql)'
          : 'Connected to Supabase, but schema tables are not initialized yet (run supabase/schema.sql)'
      };
    }

    return {
      configured: true,
      url: supabaseUrl,
      connected: false,
      tablesReady: false,
      mode: 'memory_fallback',
      message: error.message
    };
  } catch (err: any) {
    return {
      configured: true,
      url: supabaseUrl,
      connected: false,
      tablesReady: false,
      mode: 'memory_fallback',
      message: err?.message || 'Unable to reach Supabase'
    };
  }
}

// In-memory store fallback for instant local testing/development
export interface ProfileItem {
  user_id: string;
  name: string;
  photo_url: string;
  location: string;
  bio: string;
  role_data: Record<string, any>;
}

export interface VerificationLevelItem {
  id: string;
  user_id: string;
  level: number;
  status: string;
  verified_at?: string;
  notes?: string;
}

export interface DealRoomItem {
  id: string;
  conversation_id: string;
  business_id?: string;
  parties: string[];
  status: string;
  terms: {
    investment_amount?: string;
    equity_percentage?: string;
    valuation_cap?: string;
    nda_signed?: boolean;
    documents?: { title: string; url: string }[];
  };
}

export interface AuditLogItem {
  id: string;
  user_id: string;
  action: string;
  entity: string;
  metadata?: any;
  created_at: string;
}

export interface ReportItem {
  id: string;
  reporter_id: string;
  reported_id: string;
  reason: string;
  status: string;
  created_at: string;
}

export const memoryStore = {
  users: [
    { id: '00000000-0000-0000-0000-000000000001', role: 'entrepreneur', email: 'manthupanuganti@gmail.com', phone: '+919876543210' },
    { id: '00000000-0000-0000-0000-000000000002', role: 'investor', email: 'ananya.sharma@bluestarcap.in', phone: '+919876543211' },
    { id: '00000000-0000-0000-0000-000000000003', role: 'resource_provider', email: 'vikram.logistics@chennai.in', phone: '+919876543212' },
    { id: '00000000-0000-0000-0000-000000000004', role: 'job_seeker', email: 'priya.dev@techhyd.in', phone: '+919876543213' },
    { id: '00000000-0000-0000-0000-000000000005', role: 'admin', email: 'admin@tieup.in', phone: '+919876543214' }
  ],
  profiles: [
    {
      user_id: '00000000-0000-0000-0000-000000000001',
      name: 'HEMANTH PANUGANTI',
      photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
      location: 'Bengaluru, Karnataka',
      bio: 'Founder at KrishiVeda AI. Building IoT-driven precision irrigation for Indian farmers.',
      role_data: {
        education: 'B.Tech IIT Madras',
        experience_years: 6,
        aadhaar_demo_verified: true,
        aadhaar_demo_masked: 'XXXX-XXXX-9012',
        aadhaar_demo_hash: hashAadhaarReference('123456789012'),
        aadhaar_demo_verified_at: '2026-12-22T00:00:00.000Z'
      }
    },
    {
      user_id: '00000000-0000-0000-0000-000000000002',
      name: 'Ananya Sharma',
      photo_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2',
      location: 'Mumbai, Maharashtra',
      bio: 'Managing Director at BlueStar Ventures. 12+ years investing in Seed & Series A B2B, FinTech & AgriTech.',
      role_data: { fund_name: 'BlueStar Ventures', deals_closed: 18 }
    },
    {
      user_id: '00000000-0000-0000-0000-000000000003',
      name: 'Vikram Logistics',
      photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
      location: 'Chennai, Tamil Nadu',
      bio: 'Fleet owner offering solar-powered cold storage transport trucks & warehouses across South India.',
      role_data: { fleet_size: 24, gstin_verified: true }
    },
    {
      user_id: '00000000-0000-0000-0000-000000000004',
      name: 'Priya Sundaram',
      photo_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956',
      location: 'Hyderabad, Telangana',
      bio: 'Senior Full Stack & AI Engineer (React, Node, Python). 5 years building scalable web applications.',
      role_data: { github: 'priyadev', experience_years: 5 }
    },
    {
      user_id: '00000000-0000-0000-0000-000000000005',
      name: 'TieUP Admin Officer',
      photo_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
      location: 'New Delhi',
      bio: 'Platform KYC & Dispute Administrator',
      role_data: {}
    }
  ] as ProfileItem[],
  verificationLevels: [
    { id: '90000000-0000-0000-0000-000000000001', user_id: '00000000-0000-0000-0000-000000000001', level: 1, status: 'verified' },
    { id: '90000000-0000-0000-0000-000000000002', user_id: '00000000-0000-0000-0000-000000000001', level: 2, status: 'verified' },
    { id: '90000000-0000-0000-0000-000000000003', user_id: '00000000-0000-0000-0000-000000000001', level: 3, status: 'verified' },
    { id: '90000000-0000-0000-0000-000000000004', user_id: '00000000-0000-0000-0000-000000000001', level: 4, status: 'verified' },
    { id: '90000000-0000-0000-0000-000000000005', user_id: '00000000-0000-0000-0000-000000000002', level: 1, status: 'verified' },
    { id: '90000000-0000-0000-0000-000000000006', user_id: '00000000-0000-0000-0000-000000000002', level: 2, status: 'verified' },
    { id: '90000000-0000-0000-0000-000000000007', user_id: '00000000-0000-0000-0000-000000000002', level: 3, status: 'verified' },
    { id: '90000000-0000-0000-0000-000000000008', user_id: '00000000-0000-0000-0000-000000000002', level: 4, status: 'verified' },
    { id: '90000000-0000-0000-0000-000000000009', user_id: '00000000-0000-0000-0000-000000000002', level: 5, status: 'verified' }
  ] as VerificationLevelItem[],
  trustScores: [
    { user_id: '00000000-0000-0000-0000-000000000001', score: 78, tier: 'Trusted' },
    { user_id: '00000000-0000-0000-0000-000000000002', score: 92, tier: 'Elite' },
    { user_id: '00000000-0000-0000-0000-000000000003', score: 68, tier: 'Trusted' },
    { user_id: '00000000-0000-0000-0000-000000000004', score: 55, tier: 'Verified' },
    { user_id: '00000000-0000-0000-0000-000000000005', score: 99, tier: 'Elite' }
  ],
  businessIdeas: [
    {
      id: '10000000-0000-0000-0000-000000000001',
      owner_id: '00000000-0000-0000-0000-000000000001',
      title: 'KrishiVeda AI - Smart Solar Hydro-Pumps',
      category: 'AgriTech',
      stage: 'MVP',
      status: 'active',
      views_count: 142,
      details: {
        problem: 'Indian farmers lose 30% crop yield due to irregular groundwater irrigation & high diesel pump costs.',
        solution: 'IoT solar-pump controller with automated soil moisture sensors & AI weather predictive irrigation schedules.',
        business_model: 'Hardware unit sales + annual software telemetry subscription.',
        required_investment: '₹5,00,00,000',
        expected_revenue: '₹12,00,00,000 Year 2',
        expected_profit: '₹3,50,00,000 Year 2',
        resources_needed: ['Solar panel supplier', 'Cold storage fleet transport'],
        team_needed: ['Senior Full Stack Developer', 'Embedded IoT Engineer']
      }
    },
    {
      id: '10000000-0000-0000-0000-000000000002',
      owner_id: '00000000-0000-0000-0000-000000000001',
      title: 'FinDukan - Kirana Store Micro-Credit Protocol',
      category: 'FinTech',
      stage: 'growth',
      status: 'active',
      views_count: 310,
      details: {
        problem: '12M+ Kirana store owners lack formal credit history for working capital loans.',
        solution: 'UPI QR transaction flow analytics + automated micro-credit underwriting algorithm.',
        business_model: '0.8% origination fee per invoice discounted + NBFC lending interest share.',
        required_investment: '₹15,00,00,000',
        expected_revenue: '₹40,00,00,000 Year 3',
        expected_profit: '₹12,00,00,000 Year 3',
        resources_needed: ['NBFC Partner', 'POS hardware terminals'],
        team_needed: ['Credit Risk Modeler', 'Android Developer']
      }
    }
  ],
  investorProfiles: [
    {
      user_id: '00000000-0000-0000-0000-000000000002',
      min_investment: 2000000,
      max_investment: 100000000,
      industries: ['AgriTech', 'FinTech', 'CleanTech', 'EdTech'],
      locations: ['Bengaluru', 'Mumbai', 'Chennai', 'Hyderabad'],
      risk_appetite: 'Moderate',
      portfolio_summary: 'Managing BlueStar Ventures Seed Fund II. 18 portfolio investments.'
    }
  ],
  resourceListings: [
    {
      id: '20000000-0000-0000-0000-000000000001',
      provider_id: '00000000-0000-0000-0000-000000000003',
      type: 'transport',
      title: 'Solar Refrigerated Fleet (10 Ton Capacity)',
      location: 'Chennai, Tamil Nadu',
      status: 'available',
      details: {
        description: 'Temperature controlled solar trucks (-18C to +15C) with live IoT GPS telemetry.',
        quantity: '5 Units',
        price_terms: '₹45 / km or ₹85,000 / month lease',
        photos: ['https://images.unsplash.com/photo-1601584115197-04ecc0da31d7']
      }
    },
    {
      id: '20000000-0000-0000-0000-000000000002',
      provider_id: '00000000-0000-0000-0000-000000000003',
      type: 'warehouse',
      title: '25,000 Sq.Ft Grade-A Logistics Warehouse',
      location: 'Bengaluru Outer Ring Road',
      status: 'available',
      details: {
        description: 'High ceiling logistics park with 24/7 security, dock levelers, and solar power back-up.',
        quantity: '1 Space',
        price_terms: '₹35 / Sq.Ft / month',
        photos: ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d']
      }
    }
  ],
  jobListings: [
    {
      id: '30000000-0000-0000-0000-000000000001',
      poster_id: '00000000-0000-0000-0000-000000000001',
      title: 'Lead AI & IoT Engineer',
      skills: ['React', 'Node.js', 'Python', 'IoT', 'TypeScript'],
      status: 'open',
      details: {
        description: 'Build real-time sensor analytics dashboard & edge model pipeline for smart agriculture pumps.',
        location: 'Bengaluru (Hybrid)',
        salary_min: 1800000,
        salary_max: 2800000,
        job_type: 'Full-time'
      }
    }
  ],
  jobSeekers: [
    {
      user_id: '00000000-0000-0000-0000-000000000004',
      skills: ['React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL'],
      resume_url: 'https://TieUP-platform.in/resumes/priya_sundaram_cv.pdf',
      availability: 'Immediate (15 days notice)',
      min_salary: 2000000,
      max_salary: 3000000,
      preference: 'hybrid'
    }
  ],
  matches: [
    {
      id: '80000000-0000-0000-0000-000000000001',
      type: 'entrepreneur_investor',
      user_a_id: '00000000-0000-0000-0000-000000000001',
      user_b_id: '00000000-0000-0000-0000-000000000002',
      target_id: '10000000-0000-0000-0000-000000000001',
      reason: 'Matched because investor prefers AgriTech in Bengaluru & your business stage is MVP within investment range ₹2M - ₹100M.',
      score: 94,
      status: 'accepted'
    },
    {
      id: '80000000-0000-0000-0000-000000000002',
      type: 'entrepreneur_resource',
      user_a_id: '00000000-0000-0000-0000-000000000001',
      user_b_id: '00000000-0000-0000-0000-000000000003',
      target_id: '20000000-0000-0000-0000-000000000001',
      reason: 'Matched because resource provider offers solar refrigerated trucks needed for KrishiVeda harvest distribution.',
      score: 88,
      status: 'suggested'
    }
  ],
  conversations: [
    {
      id: '40000000-0000-0000-0000-000000000001',
      type: '1:1',
      participants: ['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'],
      title: 'KrishiVeda Seed Funding Discussion',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ],
  messages: [
    {
      id: '50000000-0000-0000-0000-000000000001',
      conversation_id: '40000000-0000-0000-0000-000000000001',
      sender_id: '00000000-0000-0000-0000-000000000002',
      content: 'Hi HEMANTH PANUGANTI! I thoroughly reviewed KrishiVeda AI on TieUP. The solar pump IoT integration looks very promising for South India.',
      type: 'text',
      created_at: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: '50000000-0000-0000-0000-000000000002',
      conversation_id: '40000000-0000-0000-0000-000000000001',
      sender_id: '00000000-0000-0000-0000-000000000001',
      content: 'Thank you Ananya! Glad to connect. I have uploaded our pitch deck and unit economics breakdown to our TieUP Deal Room.',
      type: 'text',
      created_at: new Date(Date.now() - 43200000).toISOString()
    }
  ],
  dealRooms: [
    {
      id: '60000000-0000-0000-0000-000000000001',
      conversation_id: '40000000-0000-0000-0000-000000000001',
      business_id: '10000000-0000-0000-0000-000000000001',
      parties: ['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'],
      status: 'negotiating',
      terms: {
        investment_amount: '₹2,50,00,000',
        equity_percentage: '12.5%',
        valuation_cap: '₹20,00,00,000',
        nda_signed: true,
        documents: [
          { title: 'KrishiVeda_PitchDeck_2026.pdf', url: 'https://TieUP.in/vault/pitch.pdf' },
          { title: 'Bi-Annual_Financial_Projections.xlsx', url: 'https://TieUP.in/vault/financials.xlsx' }
        ]
      }
    }
  ],
  dealMilestones: [
    {
      id: '70000000-0000-0000-0000-000000000001',
      deal_room_id: '60000000-0000-0000-0000-000000000001',
      title: 'Complete Third-Party Hardware Safety & IoT Certification',
      deadline: '2026-10-15',
      assigned_to: '00000000-0000-0000-0000-000000000001',
      status: 'in_progress'
    },
    {
      id: '70000000-0000-0000-0000-000000000002',
      deal_room_id: '60000000-0000-0000-0000-000000000001',
      title: 'Legal Due Diligence & Shareholder Agreement Signoff',
      deadline: '2026-11-01',
      assigned_to: '00000000-0000-0000-0000-000000000002',
      status: 'pending'
    }
  ],
  reports: [],
  auditLogs: [
    {
      id: 'al1',
      user_id: '00000000-0000-0000-0000-000000000001',
      action: 'LOGIN_OTP_VERIFIED',
      entity: 'auth',
      created_at: new Date().toISOString()
    }
  ]
};
