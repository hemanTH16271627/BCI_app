import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api/client';
import { BusinessIdea, MatchItem, ResourceListing, JobListing, DealRoom } from '../types';
import { TrustBadge } from '../components/TrustBadge';
import { VerificationLevelIndicator } from '../components/VerificationLevelIndicator';
import { BusinessCard } from '../components/BusinessCard';
import { MatchCard } from '../components/MatchCard';
import { ResourceCard } from '../components/ResourceCard';
import { JobCard } from '../components/JobCard';
import { Building2, TrendingUp, Truck, Briefcase, ShieldCheck, Plus, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { role, profile, trustScore, aadhaarStatus } = useAuth();
  const [businesses, setBusinesses] = useState<BusinessIdea[]>([]);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [resources, setResources] = useState<ResourceListing[]>([]);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [dealRooms, setDealRooms] = useState<DealRoom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [role]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [bizRes, matchRes, resRes, jobRes] = await Promise.all([
        fetchApi('/businesses').catch(() => ({ businesses: [] })),
        fetchApi('/matches').catch(() => ({ matches: [] })),
        fetchApi('/resources').catch(() => ({ resources: [] })),
        fetchApi('/jobs').catch(() => ({ jobs: [] }))
      ]);

      setBusinesses(bizRes.businesses || []);
      setMatches(matchRes.matches || []);
      setResources(resRes.resources || []);
      setJobs(jobRes.jobs || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Profile Summary */}
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0F2548 100%)', color: '#FFF' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <img
              src={profile?.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'}
              alt={profile?.name || 'User'}
              style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--accent)' }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Welcome, {profile?.name}</h1>
                <TrustBadge score={trustScore?.score} tier={trustScore?.tier} />
                <Link
                  to="/aadhaar-auth"
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: '999px',
                    background: aadhaarStatus?.verified ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.25)',
                    color: aadhaarStatus?.verified ? '#86EFAC' : '#FECACA',
                    border: `1px solid ${aadhaarStatus?.verified ? '#4ADE80' : '#F87171'}`
                  }}
                >
                  {aadhaarStatus?.verified
                    ? `Aadhaar Demo: VERIFIED (${aadhaarStatus.maskedAadhaar || 'XXXX-XXXX-XXXX'})`
                    : 'Aadhaar Demo: UNVERIFIED (Verify)'}
                </Link>
              </div>
              <p style={{ color: '#D1D5DB', fontSize: '0.9rem' }}>
                Role: <strong style={{ color: 'var(--accent)', textTransform: 'uppercase' }}>{role}</strong> • {profile?.location}
              </p>
            </div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)', backdropFilter: 'blur(4px)' }}>
            <VerificationLevelIndicator levelsStatus={[{ level: 1, status: 'verified' }, { level: 2, status: 'verified' }, { level: 3, status: 'verified' }, { level: 4, status: 'verified' }]} />
          </div>
        </div>
      </div>

      {/* RENDER ROLE-SPECIFIC DASHBOARDS */}
      {role === 'entrepreneur' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Top Metric Bar */}
          <div className="grid-4">
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>My Published Ideas</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>2 Ideas</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--success)' }}>142 Views Today</span>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Investor Pipeline</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-hover)' }}>3 Interested</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>1 Deal Room Active</span>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Resources Seeking</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)' }}>Cold Storage Fleet</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>2 Matched Providers</span>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Milestone Progress</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>65% Done</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--warning)' }}>1 Pending Certification</span>
            </div>
          </div>

          {/* Section: AI Investor & Resource Matches */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)' }}>AI Recommended Investor & Resource Matches</h2>
              <Link to="/businesses" className="btn btn-outline btn-sm">+ Publish New Idea</Link>
            </div>
            <div className="grid-2">
              {matches.map(m => (
                <MatchCard key={m.id} match={m} onAction={(id, act) => alert(`Match action: ${act}`)} />
              ))}
            </div>
          </div>

          {/* Section: My Business Ideas */}
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>My Active Business Ideas</h2>
            <div className="grid-2">
              {businesses.slice(0, 2).map(b => (
                <BusinessCard key={b.id} business={b} onExpressInterest={() => {}} />
              ))}
            </div>
          </div>
        </div>
      )}

      {role === 'investor' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="grid-3">
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Fund Deployment</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>₹2 Cr - ₹10 Cr</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Watchlist Startups</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-hover)' }}>5 Saved</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Deal Rooms</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--success)' }}>1 Deal Room</h3>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>High-Match Opportunity Feed</h2>
            <div className="grid-2">
              {businesses.map(b => (
                <BusinessCard key={b.id} business={b} onExpressInterest={(id) => alert(`Expressing interest in business ${id}`)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {role === 'resource_provider' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="grid-3">
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>My Active Resource Listings</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>{resources.length} Listed</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Incoming Rental Enquiries</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-hover)' }}>4 Requests</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Estimated Monthly Revenue</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--success)' }}>₹4,25,000</h3>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>My Equipment & Space Listings</h2>
            <div className="grid-2">
              {resources.map(r => (
                <ResourceCard key={r.id} resource={r} onBook={() => alert(`Managing resource ${r.id}`)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {role === 'job_seeker' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="grid-3">
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Skill Verification Level</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>Level 6 (Verified)</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Applications Sent</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-hover)' }}>2 Startups</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target Salary Expectation</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--success)' }}>₹20L - ₹30L / yr</h3>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>Matched Opportunities</h2>
            <div className="grid-2">
              {jobs.map(j => (
                <JobCard key={j.id} job={j} onApply={(id) => alert(`Applied to job ${id}`)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {role === 'admin' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="grid-4">
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pending KYC Reviews</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--warning)' }}>3 Pending</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Users</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>5 Users</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Deal Rooms</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)' }}>1 Active</h3>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Fraud & Dispute Flags</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--danger)' }}>0 Flags</h3>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>KYC Verification Queue (Levels 3–7)</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Click on <Link to="/admin" style={{ fontWeight: 700, color: 'var(--primary)' }}>Admin Portal</Link> to review document photos and approve Level 3 & 4 credentials.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
