-- TieUP Sample Seed Data

-- Clear existing data (if needed)
TRUNCATE TABLE users, profiles, verification_levels, trust_scores, business_ideas, investor_profiles, resource_listings, job_listings, job_seekers, matches, conversations, messages, deal_rooms, deal_milestones, reviews, notifications, reports, audit_logs, subscriptions RESTART IDENTITY CASCADE;

-- Demo Users
INSERT INTO users (id, role, email, phone) VALUES
('00000000-0000-0000-0000-000000000001', 'entrepreneur', 'rajesh.kumar@agritech.in', '+919876543210'),
('00000000-0000-0000-0000-000000000002', 'investor', 'ananya.sharma@bluestarcap.in', '+919876543211'),
('00000000-0000-0000-0000-000000000003', 'resource_provider', 'vikram.logistics@chennai.in', '+919876543212'),
('00000000-0000-0000-0000-000000000004', 'job_seeker', 'priya.dev@techhyd.in', '+919876543213'),
('00000000-0000-0000-0000-000000000005', 'admin', 'admin@tieup.in', '+919876543214');

-- Profiles
INSERT INTO profiles (user_id, name, location, bio, photo_url, role_data) VALUES
('00000000-0000-0000-0000-000000000001', 'Rajesh Kumar', 'Bengaluru, Karnataka', 'Founder at KrishiVeda AI. Building IoT-driven precision irrigation for Indian farmers.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb', '{"education": "B.Tech IIT Madras", "experience_years": 6}'::jsonb),
('00000000-0000-0000-0000-000000000002', 'Ananya Sharma', 'Mumbai, Maharashtra', 'Managing Director at BlueStar Ventures. 12+ years investing in Seed & Series A B2B, FinTech & AgriTech.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2', '{"fund_name": "BlueStar Ventures", "deals_closed": 18}'::jsonb),
('00000000-0000-0000-0000-000000000003', 'Vikram Logistics', 'Chennai, Tamil Nadu', 'Fleet owner offering solar-powered cold storage transport trucks & warehouses across South India.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d', '{"fleet_size": 24, "gstin_verified": true}'::jsonb),
('00000000-0000-0000-0000-000000000004', 'Priya Sundaram', 'Hyderabad, Telangana', 'Senior Full Stack & AI Engineer (React, Node, Python). 5 years building scalable web applications.', 'https://images.unsplash.com/photo-1580489944761-15a19d654956', '{"github": "priyadev", "experience_years": 5}'::jsonb),
('00000000-0000-0000-0000-000000000005', 'TieUP Admin', 'New Delhi', 'Platform Compliance & Verification Officer', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e', '{}'::jsonb);

-- Verification Levels & Trust Scores
INSERT INTO verification_levels (user_id, level, status, verified_at) VALUES
('00000000-0000-0000-0000-000000000001', 1, 'verified', CURRENT_TIMESTAMP),
('00000000-0000-0000-0000-000000000001', 2, 'verified', CURRENT_TIMESTAMP),
('00000000-0000-0000-0000-000000000001', 3, 'verified', CURRENT_TIMESTAMP),
('00000000-0000-0000-0000-000000000001', 4, 'verified', CURRENT_TIMESTAMP),
('00000000-0000-0000-0000-000000000002', 1, 'verified', CURRENT_TIMESTAMP),
('00000000-0000-0000-0000-000000000002', 2, 'verified', CURRENT_TIMESTAMP),
('00000000-0000-0000-0000-000000000002', 3, 'verified', CURRENT_TIMESTAMP),
('00000000-0000-0000-0000-000000000002', 4, 'verified', CURRENT_TIMESTAMP),
('00000000-0000-0000-0000-000000000002', 5, 'verified', CURRENT_TIMESTAMP);

INSERT INTO trust_scores (user_id, score, tier) VALUES
('00000000-0000-0000-0000-000000000001', 78, 'Trusted'),
('00000000-0000-0000-0000-000000000002', 92, 'Elite'),
('00000000-0000-0000-0000-000000000003', 68, 'Trusted'),
('00000000-0000-0000-0000-000000000004', 55, 'Verified'),
('00000000-0000-0000-0000-000000000005', 99, 'Elite');

-- Business Ideas
INSERT INTO business_ideas (id, owner_id, title, category, stage, details, status) VALUES
('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'KrishiVeda AI - Smart Solar Hydro-Pumps', 'AgriTech', 'MVP', '{
    "problem": "Indian farmers lose 30% crop yield due to irregular groundwater irrigation & high diesel costs.",
    "solution": "IoT solar-pump controller with automated soil moisture sensors & AI weather predictive schedule.",
    "business_model": "Hardware sales + annual software subscription for farm analytics.",
    "required_investment": "₹50,000,000",
    "expected_revenue": "₹120,000,000 Year 2",
    "expected_profit": "₹35,000,000 Year 2",
    "resources_needed": ["Solar panel supplier", "Cold storage fleet"],
    "team_needed": ["Senior Full Stack Developer", "Hardware Embedded Engineer"]
}'::jsonb, 'active');

-- Investor Profile
INSERT INTO investor_profiles (user_id, min_investment, max_investment, industries, locations, risk_appetite, portfolio_summary) VALUES
('00000000-0000-0000-0000-000000000002', 2000000.00, 100000000.00, ARRAY['AgriTech', 'FinTech', 'CleanTech'], ARRAY['Bengaluru', 'Mumbai', 'Chennai'], 'Moderate', 'Invested in 18 startups including AgroSense & CleanEnergy India.');

-- Resource Listing
INSERT INTO resource_listings (id, provider_id, type, title, location, details, status) VALUES
('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'transport', 'Solar Refrigerated Trucks (10 Ton Capacity)', 'Chennai, TN', '{
    "description": "Temperature controlled transport (-18C to +15C) with GPS tracking and solar battery back-up.",
    "quantity": "5 Trucks",
    "price_terms": "₹45 / km or ₹85,000 / month lease",
    "photos": ["https://images.unsplash.com/photo-1601584115197-04ecc0da31d7"]
}'::jsonb, 'available');

-- Job Listing
INSERT INTO job_listings (id, poster_id, title, skills, details, status) VALUES
('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Lead AI & IoT Developer', ARRAY['React', 'Node.js', 'Python', 'IoT'], '{
    "description": "Looking for a full stack engineer to build telemetry dashboard & edge model inference.",
    "location": "Bengaluru (Hybrid)",
    "salary_min": 1800000,
    "salary_max": 2800000
}'::jsonb, 'open');

-- Job Seeker
INSERT INTO job_seekers (user_id, skills, availability, min_salary, max_salary, preference) VALUES
('00000000-0000-0000-0000-000000000004', ARRAY['React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL'], 'Immediate', 2000000, 3000000, 'hybrid');

-- Matches
INSERT INTO matches (type, user_a_id, user_b_id, target_id, reason, score, status) VALUES
('entrepreneur_investor', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Matched because investor prefers AgriTech in Bengaluru & your stage is MVP within investment range ₹2M - ₹100M.', 94, 'accepted'),
('entrepreneur_resource', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'Matched because resource provider offers cold storage transport trucks required for your solar agri pumps.', 88, 'suggested');
