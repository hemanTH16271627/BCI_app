-- TieUP Sample Seed Data

-- Clear existing data (if needed)
TRUNCATE TABLE users, profiles, verification_levels, trust_scores, business_ideas, investor_profiles, resource_listings, job_listings, job_seekers, matches, conversations, messages, deal_rooms, deal_milestones, reviews, notifications, reports, audit_logs, subscriptions RESTART IDENTITY CASCADE;

-- Demo Users
INSERT INTO users (id, role, email, phone) VALUES
('00000000-0000-0000-0000-000000000001', 'entrepreneur', 'manthupanuganti@gmail.com', '+919876543210'),
('00000000-0000-0000-0000-000000000002', 'investor', 'ananya.sharma@bluestarcap.in', '+919876543211'),
('00000000-0000-0000-0000-000000000003', 'resource_provider', 'vikram.logistics@chennai.in', '+919876543212'),
('00000000-0000-0000-0000-000000000004', 'job_seeker', 'priya.dev@techhyd.in', '+919876543213'),
('00000000-0000-0000-0000-000000000005', 'admin', 'admin@tieup.in', '+919876543214');

-- Profiles
INSERT INTO profiles (user_id, name, location, bio, photo_url, role_data) VALUES
('00000000-0000-0000-0000-000000000001', 'HEMANTH PANUGANTI', 'Bengaluru, Karnataka', 'Founder at KrishiVeda AI. Building IoT-driven precision irrigation for Indian farmers.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb', '{"education": "B.Tech IIT Madras", "experience_years": 6}'::jsonb),
('00000000-0000-0000-0000-000000000002', 'Ananya Sharma', 'Mumbai, Maharashtra', 'Managing Director at BlueStar Ventures. 12+ years investing in Seed & Series A B2B, FinTech & AgriTech.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2', '{"fund_name": "BlueStar Ventures", "deals_closed": 18}'::jsonb),
('00000000-0000-0000-0000-000000000003', 'Vikram Logistics', 'Chennai, Tamil Nadu', 'Fleet owner offering solar-powered cold storage transport trucks & warehouses across South India.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d', '{"fleet_size": 24, "gstin_verified": true}'::jsonb),
('00000000-0000-0000-0000-000000000004', 'Priya Sundaram', 'Hyderabad, Telangana', 'Senior Full Stack & AI Engineer (React, Node, Python). 5 years building scalable web applications.', 'https://images.unsplash.com/photo-1580489944761-15a19d654956', '{"github": "priyadev", "experience_years": 5}'::jsonb),
('00000000-0000-0000-0000-000000000005', 'TieUP Admin Officer', 'New Delhi', 'Platform KYC & Dispute Administrator', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e', '{}'::jsonb);

-- Verification Levels & Trust Scores
INSERT INTO verification_levels (id, user_id, level, status, verified_at) VALUES
('90000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 1, 'verified', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 2, 'verified', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 3, 'verified', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 4, 'verified', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000002', 1, 'verified', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000002', 2, 'verified', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000002', 3, 'verified', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000002', 4, 'verified', CURRENT_TIMESTAMP),
('90000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000002', 5, 'verified', CURRENT_TIMESTAMP);

INSERT INTO trust_scores (user_id, score, tier) VALUES
('00000000-0000-0000-0000-000000000001', 78, 'Trusted'),
('00000000-0000-0000-0000-000000000002', 92, 'Elite'),
('00000000-0000-0000-0000-000000000003', 68, 'Trusted'),
('00000000-0000-0000-0000-000000000004', 55, 'Verified'),
('00000000-0000-0000-0000-000000000005', 99, 'Elite');

-- Business Ideas
INSERT INTO business_ideas (id, owner_id, title, category, stage, details, status, views_count) VALUES
('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'KrishiVeda AI - Smart Solar Hydro-Pumps', 'AgriTech', 'MVP', '{
    "problem": "Indian farmers lose 30% crop yield due to irregular groundwater irrigation & high diesel pump costs.",
    "solution": "IoT solar-pump controller with automated soil moisture sensors & AI weather predictive irrigation schedules.",
    "business_model": "Hardware unit sales + annual software telemetry subscription.",
    "required_investment": "₹5,00,00,000",
    "expected_revenue": "₹12,00,00,000 Year 2",
    "expected_profit": "₹3,50,00,000 Year 2",
    "resources_needed": ["Solar panel supplier", "Cold storage fleet transport"],
    "team_needed": ["Senior Full Stack Developer", "Embedded IoT Engineer"]
}'::jsonb, 'active', 142),
('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'FinDukan - Kirana Store Micro-Credit Protocol', 'FinTech', 'growth', '{
    "problem": "12M+ Kirana store owners lack formal credit history for working capital loans.",
    "solution": "UPI QR transaction flow analytics + automated micro-credit underwriting algorithm.",
    "business_model": "0.8% origination fee per invoice discounted + NBFC lending interest share.",
    "required_investment": "₹15,00,00,000",
    "expected_revenue": "₹40,00,00,000 Year 3",
    "expected_profit": "₹12,00,00,000 Year 3",
    "resources_needed": ["NBFC Partner", "POS hardware terminals"],
    "team_needed": ["Credit Risk Modeler", "Android Developer"]
}'::jsonb, 'active', 310);

-- Investor Profile
INSERT INTO investor_profiles (user_id, min_investment, max_investment, industries, locations, risk_appetite, portfolio_summary) VALUES
('00000000-0000-0000-0000-000000000002', 2000000.00, 100000000.00, ARRAY['AgriTech', 'FinTech', 'CleanTech', 'EdTech'], ARRAY['Bengaluru', 'Mumbai', 'Chennai', 'Hyderabad'], 'Moderate', 'Managing BlueStar Ventures Seed Fund II. 18 portfolio investments.');

-- Resource Listings
INSERT INTO resource_listings (id, provider_id, type, title, location, details, status) VALUES
('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'transport', 'Solar Refrigerated Fleet (10 Ton Capacity)', 'Chennai, Tamil Nadu', '{
    "description": "Temperature controlled solar trucks (-18C to +15C) with live IoT GPS telemetry.",
    "quantity": "5 Units",
    "price_terms": "₹45 / km or ₹85,000 / month lease",
    "photos": ["https://images.unsplash.com/photo-1601584115197-04ecc0da31d7"]
}'::jsonb, 'available'),
('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'warehouse', '25,000 Sq.Ft Grade-A Logistics Warehouse', 'Bengaluru Outer Ring Road', '{
    "description": "High ceiling logistics park with 24/7 security, dock levelers, and solar power back-up.",
    "quantity": "1 Space",
    "price_terms": "₹35 / Sq.Ft / month",
    "photos": ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d"]
}'::jsonb, 'available');

-- Job Listing
INSERT INTO job_listings (id, poster_id, title, skills, details, status) VALUES
('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Lead AI & IoT Engineer', ARRAY['React', 'Node.js', 'Python', 'IoT', 'TypeScript'], '{
    "description": "Build real-time sensor analytics dashboard & edge model inference pipeline for smart agriculture pumps.",
    "location": "Bengaluru (Hybrid)",
    "salary_min": 1800000,
    "salary_max": 2800000,
    "job_type": "Full-time"
}'::jsonb, 'open');

-- Job Seeker
INSERT INTO job_seekers (user_id, skills, resume_url, availability, min_salary, max_salary, preference) VALUES
('00000000-0000-0000-0000-000000000004', ARRAY['React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL'], 'https://TieUP-platform.in/resumes/priya_sundaram_cv.pdf', 'Immediate (15 days notice)', 2000000, 3000000, 'hybrid');

-- Matches
INSERT INTO matches (id, type, user_a_id, user_b_id, target_id, reason, score, status) VALUES
('80000000-0000-0000-0000-000000000001', 'entrepreneur_investor', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Matched because investor prefers AgriTech in Bengaluru & your business stage is MVP within investment range ₹2M - ₹100M.', 94, 'accepted'),
('80000000-0000-0000-0000-000000000002', 'entrepreneur_resource', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'Matched because resource provider offers solar refrigerated trucks needed for KrishiVeda harvest distribution.', 88, 'suggested');

-- Conversations & Messages
INSERT INTO conversations (id, type, participants, title) VALUES
('40000000-0000-0000-0000-000000000001', '1:1', ARRAY['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002']::UUID[], 'KrishiVeda Seed Funding Discussion');

INSERT INTO messages (id, conversation_id, sender_id, content, type) VALUES
('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Hi HEMANTH PANUGANTI! I thoroughly reviewed KrishiVeda AI on TieUP. The solar pump IoT integration looks very promising for South India.', 'text'),
('50000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Thank you Ananya! Glad to connect. I have uploaded our pitch deck and unit economics breakdown to our TieUP Deal Room.', 'text');

-- Deal Room & Milestones
INSERT INTO deal_rooms (id, conversation_id, business_id, parties, status, terms) VALUES
('60000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', ARRAY['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002']::UUID[], 'negotiating', '{
    "investment_amount": "₹2,50,00,000",
    "equity_percentage": "12.5%",
    "valuation_cap": "₹20,00,00,000",
    "nda_signed": true,
    "documents": [
        {"title": "KrishiVeda_PitchDeck_2026.pdf", "url": "https://TieUP.in/vault/pitch.pdf"},
        {"title": "Bi-Annual_Financial_Projections.xlsx", "url": "https://TieUP.in/vault/financials.xlsx"}
    ]
}'::jsonb);

INSERT INTO deal_milestones (id, deal_room_id, title, deadline, assigned_to, status) VALUES
('70000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', 'Complete Third-Party Hardware Safety & IoT Certification', '2026-10-15', '00000000-0000-0000-0000-000000000001', 'in_progress'),
('70000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000001', 'Legal Due Diligence & Shareholder Agreement Signoff', '2026-11-01', '00000000-0000-0000-0000-000000000002', 'pending');
