-- TieUP (Connect, Invest & Scale) - Supabase Database Schema
-- Production-ready PostgreSQL schema with Row Level Security (RLS) policies

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role VARCHAR(50) NOT NULL CHECK (role IN ('entrepreneur', 'investor', 'resource_provider', 'job_seeker', 'admin')),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. PROFILES TABLE.
CREATE TABLE IF NOT EXISTS profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    photo_url TEXT,
    location VARCHAR(255),
    bio TEXT,
    role_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. VERIFICATION LEVELS TABLE
-- Privacy Rule: NEVER store raw PAN/Aadhaar/Bank details. Only status & badges.
CREATE TABLE IF NOT EXISTS verification_levels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 7),
    status VARCHAR(50) NOT NULL CHECK (status IN ('unverified', 'pending', 'verified', 'rejected')),
    verified_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    UNIQUE(user_id, level)
);

-- 4. TRUST SCORES TABLE
CREATE TABLE IF NOT EXISTS trust_scores (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    score INTEGER DEFAULT 10 CHECK (score BETWEEN 0 AND 100),
    tier VARCHAR(50) DEFAULT 'Basic' CHECK (tier IN ('Basic', 'Verified', 'Trusted', 'Elite')),
    last_calculated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. BUSINESS IDEAS TABLE
CREATE TABLE IF NOT EXISTS business_ideas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    stage VARCHAR(50) NOT NULL CHECK (stage IN ('idea', 'MVP', 'growth', 'scale')),
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    -- details includes: problem, solution, business_model, required_investment, expected_revenue, expected_profit, pitch_deck_url
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'funded', 'archived')),
    views_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. INVESTOR PROFILES TABLE
CREATE TABLE IF NOT EXISTS investor_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    min_investment NUMERIC(15, 2) DEFAULT 100000.00,
    max_investment NUMERIC(15, 2) DEFAULT 10000000.00,
    industries TEXT[] DEFAULT '{}',
    locations TEXT[] DEFAULT '{}',
    risk_appetite VARCHAR(50) DEFAULT 'Moderate' CHECK (risk_appetite IN ('Conservative', 'Moderate', 'Aggressive')),
    portfolio_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. RESOURCE LISTINGS TABLE
CREATE TABLE IF NOT EXISTS resource_listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL, -- transport, livestock, electronics, machinery, warehouse, land, raw_materials, services
    title VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb, -- photos, quantity, pricing, availability_calendar
    status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'rented', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. JOB LISTINGS TABLE
CREATE TABLE IF NOT EXISTS job_listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    poster_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    skills TEXT[] DEFAULT '{}',
    details JSONB NOT NULL DEFAULT '{}'::jsonb, -- description, location, salary_min, salary_max, job_type
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'closed', 'draft')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. JOB SEEKERS TABLE
CREATE TABLE IF NOT EXISTS job_seekers (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    skills TEXT[] DEFAULT '{}',
    resume_url TEXT,
    availability VARCHAR(100) DEFAULT 'Immediate',
    min_salary NUMERIC(12, 2),
    max_salary NUMERIC(12, 2),
    preference VARCHAR(50) DEFAULT 'hybrid' CHECK (preference IN ('remote', 'on-site', 'hybrid')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. MATCHES TABLE
CREATE TABLE IF NOT EXISTS matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(100) NOT NULL, -- entrepreneur_investor, entrepreneur_resource, entrepreneur_job, investor_opportunity
    user_a_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_b_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id UUID, -- optional reference to business_ideas, resource_listings, etc.
    reason TEXT NOT NULL,
    score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    status VARCHAR(50) DEFAULT 'suggested' CHECK (status IN ('suggested', 'saved', 'accepted', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. CONVERSATIONS TABLE
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(20) DEFAULT '1:1' CHECK (type IN ('1:1', 'group')),
    participants UUID[] NOT NULL,
    title VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. MESSAGES TABLE
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT,
    file_url TEXT,
    type VARCHAR(20) DEFAULT 'text' CHECK (type IN ('text', 'image', 'document', 'voice')),
    read_by UUID[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. DEAL ROOMS TABLE
CREATE TABLE IF NOT EXISTS deal_rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES business_ideas(id) ON DELETE SET NULL,
    parties UUID[] NOT NULL,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'negotiating', 'agreed', 'signed', 'cancelled')),
    terms JSONB DEFAULT '{}'::jsonb, -- investment_amount, equity_percentage, nda_signed, documents
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. DEAL MILESTONES TABLE
CREATE TABLE IF NOT EXISTS deal_milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_room_id UUID NOT NULL REFERENCES deal_rooms(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    deadline DATE,
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'overdue')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    context_id UUID, -- optional deal_room_id or resource_id
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 16. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. REPORTS TABLE
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reported_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 18. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    entity VARCHAR(100) NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 19. SUBSCRIPTIONS TABLE
CREATE TABLE IF NOT EXISTS subscriptions (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    plan VARCHAR(50) DEFAULT 'Free' CHECK (plan IN ('Free', 'Pro', 'Enterprise')),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE,
    features JSONB DEFAULT '{}'::jsonb
);

-- ROW LEVEL SECURITY (RLS) POLICIES

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE trust_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE investor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_seekers ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Public read access for active listings & public profiles
CREATE POLICY "Allow public read on profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Allow public read on active business ideas" ON business_ideas FOR SELECT USING (status = 'active');
CREATE POLICY "Allow public read on available resource listings" ON resource_listings FOR SELECT USING (status = 'available');
CREATE POLICY "Allow public read on open job listings" ON job_listings FOR SELECT USING (status = 'open');
CREATE POLICY "Allow public read on trust scores" ON trust_scores FOR SELECT USING (true);
CREATE POLICY "Allow public read on reviews" ON reviews FOR SELECT USING (true);

-- User-specific ownership RLS policies
CREATE POLICY "Users can manage own profile" ON profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own business ideas" ON business_ideas FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Users can manage own resource listings" ON resource_listings FOR ALL USING (auth.uid() = provider_id);
CREATE POLICY "Users can manage own job listings" ON job_listings FOR ALL USING (auth.uid() = poster_id);
CREATE POLICY "Users can manage own job seeker profile" ON job_seekers FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own investor profile" ON investor_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users view own notifications" ON notifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Participants view own conversations" ON conversations FOR ALL USING (auth.uid() = ANY(participants));
CREATE POLICY "Participants view deal rooms" ON deal_rooms FOR ALL USING (auth.uid() = ANY(parties));

-- Trust Score Calculator Function
CREATE OR REPLACE FUNCTION calculate_trust_score(target_user_id UUID)
RETURNS VOID AS $$
DECLARE
    v_level_count INT;
    v_review_avg NUMERIC;
    v_deal_count INT;
    v_calculated_score INT := 10;
    v_tier VARCHAR(50) := 'Basic';
BEGIN
    -- Count verified levels (max 7 levels * 8 pts = 56)
    SELECT COUNT(*) INTO v_level_count FROM verification_levels WHERE user_id = target_user_id AND status = 'verified';
    v_calculated_score := v_calculated_score + (v_level_count * 8);

    -- Review rating bonus (up to 20 pts)
    SELECT COALESCE(AVG(rating), 0) INTO v_review_avg FROM reviews WHERE reviewee_id = target_user_id;
    v_calculated_score := v_calculated_score + ROUND(v_review_avg * 4);

    -- Completed deals bonus (up to 14 pts)
    SELECT COUNT(*) INTO v_deal_count FROM deal_rooms WHERE target_user_id = ANY(parties) AND status = 'signed';
    v_calculated_score := v_calculated_score + (v_deal_count * 7);

    -- Cap score at 100
    IF v_calculated_score > 100 THEN
        v_calculated_score := 100;
    END IF;

    -- Tier designation
    IF v_calculated_score >= 85 THEN v_tier := 'Elite';
    ELSIF v_calculated_score >= 65 THEN v_tier := 'Trusted';
    ELSIF v_calculated_score >= 40 THEN v_tier := 'Verified';
    ELSE v_tier := 'Basic';
    END IF;

    INSERT INTO trust_scores (user_id, score, tier, last_calculated)
    VALUES (target_user_id, v_calculated_score, v_tier, CURRENT_TIMESTAMP)
    ON CONFLICT (user_id) DO UPDATE SET
        score = EXCLUDED.score,
        tier = EXCLUDED.tier,
        last_calculated = CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- Schema & Table Privileges for Supabase REST API Roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- 20. SIMULATED AADHAAR DEMO VERIFICATIONS (Zero plaintext Aadhaar numbers or OTPs stored)
CREATE TABLE IF NOT EXISTS aadhaar_demo_verifications (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    aadhaar_hash VARCHAR(128) UNIQUE NOT NULL,
    masked_aadhaar VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'verified' CHECK (status IN ('unverified', 'verified')),
    verified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    consent_accepted BOOLEAN DEFAULT TRUE
);

ALTER TABLE aadhaar_demo_verifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own simulated aadhaar status" ON aadhaar_demo_verifications FOR ALL USING (auth.uid() = user_id);
GRANT ALL PRIVILEGES ON TABLE aadhaar_demo_verifications TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE aadhaar_demo_verifications TO authenticated;
