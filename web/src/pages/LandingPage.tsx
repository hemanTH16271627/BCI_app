import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, TrendingUp, Truck, Briefcase, ShieldCheck, Bot, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { setRole } = useAuth();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      {/* Hero Banner */}
      <section style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0D2242 100%)', borderRadius: 'var(--radius-lg)', color: '#FFF', padding: '4rem 2rem', textAlign: 'center', boxShadow: 'var(--shadow-lg)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '850px', margin: '0 auto' }}>
          <span style={{ background: 'rgba(247, 168, 0, 0.2)', color: 'var(--accent)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.5px' }}>
            🇮🇳 INDIA'S MOST TRUSTED BUSINESS ECOSYSTEM
          </span>

          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, margin: '1.25rem 0 1rem 0', lineHeight: 1.2 }}>
            Connect, Invest & Scale Your Business With <span style={{ color: 'var(--accent)' }}>AI-Powered Trust</span>
          </h1>

          <p style={{ fontSize: '1.1rem', color: '#D1D5DB', marginBottom: '2.5rem', lineHeight: 1.6 }}>
            TieUP brings together Entrepreneurs, Investors, Resource Providers, and Job Seekers under a single DPDP Act compliant platform backed by 7-level verification.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-accent" style={{ fontSize: '1.05rem', padding: '0.85rem 1.75rem' }}>
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.12)', color: '#FFF', borderColor: 'rgba(255,255,255,0.35)', fontSize: '1.05rem', padding: '0.85rem 1.75rem' }}>
              Sign In
            </Link>
            <Link to="/businesses" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.08)', color: '#FFF', borderColor: 'rgba(255,255,255,0.25)', fontSize: '1.05rem', padding: '0.85rem 1.75rem' }}>
              Explore Business Ideas
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Core Roles Section */}
      <section>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>Four Pillars of the TieUP Ecosystem</h2>
          <p style={{ color: 'var(--text-muted)' }}>Choose your role to access tailored AI tools, verified feeds, and secure deal rooms.</p>
        </div>

        <div className="grid-4">
          <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
              <Building2 size={28} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Entrepreneur</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Publish business ideas, track investor interest, manage team hiring & pitch decks.
            </p>
            <Link to="/register" onClick={() => setRole('entrepreneur')} className="btn btn-outline btn-sm" style={{ width: '100%' }}>
              Join as Founder
            </Link>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ background: 'var(--accent-light)', color: 'var(--accent-hover)', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
              <TrendingUp size={28} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Investor</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Discover vetted opportunities, execute NDAs & manage milestone deal rooms.
            </p>
            <Link to="/register" onClick={() => setRole('investor')} className="btn btn-outline btn-sm" style={{ width: '100%' }}>
              Join as Investor
            </Link>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ background: '#ECFDF5', color: 'var(--success)', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
              <Truck size={28} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Resource Provider</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Monetize cold storage, transport fleets, warehouses, machinery & services.
            </p>
            <Link to="/register" onClick={() => setRole('resource_provider')} className="btn btn-outline btn-sm" style={{ width: '100%' }}>
              List Resources
            </Link>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ background: '#EFF6FF', color: 'var(--badge-verified)', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
              <Briefcase size={28} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Job Seeker</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Get matched with high-growth startups seeking tech, AI, and operations talent.
            </p>
            <Link to="/register" onClick={() => setRole('job_seeker')} className="btn btn-outline btn-sm" style={{ width: '100%' }}>
              Find Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* Trust & AI Section */}
      <section className="grid-2">
        <div className="card" style={{ background: 'var(--primary-light)', borderColor: '#BFDBFE' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <ShieldCheck size={24} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)' }}>7-Level Verification & Privacy</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1rem', lineHeight: 1.6 }}>
            Privacy first: TieUP stores <strong>verification status only</strong>. We NEVER expose raw Aadhaar numbers, PAN data, or bank accounts. Your Trust Score (0–100) dynamically reflects your credentials.
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={16} style={{ color: 'var(--success)' }} /> Level 1-2: Phone & Email OTP</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={16} style={{ color: 'var(--success)' }} /> Level 3-4: Identity & PAN Status Confirmation</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={16} style={{ color: 'var(--success)' }} /> Level 5-7: GST, Business & Credibility Badges</li>
          </ul>
        </div>

        <div className="card" style={{ background: 'var(--accent-light)', borderColor: '#FDE68A' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Bot size={24} style={{ color: 'var(--accent-hover)' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#92400E' }}>Anthropic Claude AI Assistant</h3>
          </div>
          <p style={{ color: '#92400E', fontSize: '0.92rem', marginBottom: '1rem', lineHeight: 1.6 }}>
            In-app AI trained on Indian business standards to evaluate pitch decks, audit due diligence risks, recommend investor matches, and optimize resource listings.
          </p>
          <div style={{ background: '#FFF', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid #FDE68A', fontSize: '0.85rem' }}>
            <Sparkles size={14} style={{ color: 'var(--accent-hover)' }} /> <em>"Matched because investor prefers AgriTech in Bengaluru & your stage is MVP..."</em>
          </div>
        </div>
      </section>
    </div>
  );
};
