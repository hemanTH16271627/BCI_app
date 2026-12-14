import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchApi } from '../api/client';
import { BusinessIdea } from '../types';
import { TrustBadge } from '../components/TrustBadge';
import { Building2, MapPin, Eye, ArrowLeft, TrendingUp, FileText, CheckCircle } from 'lucide-react';

export const BusinessDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [business, setBusiness] = useState<BusinessIdea | null>(null);

  useEffect(() => {
    if (id) {
      fetchApi(`/businesses/${id}`).then(data => setBusiness(data.business)).catch(console.error);
    }
  }, [id]);

  if (!business) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading business pitch deck...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <Link to="/businesses" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }}>
        <ArrowLeft size={16} /> Back to All Ideas
      </Link>

      <div className="card" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, padding: '4px 10px', borderRadius: '4px', background: 'var(--primary-light)', color: 'var(--primary)', textTransform: 'uppercase' }}>
              {business.category} • {business.stage} Stage
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.5rem' }}>{business.title}</h1>
          </div>
          <TrustBadge score={business.owner?.trustScore?.score} tier={business.owner?.trustScore?.tier} />
        </div>

        {/* Financial Highlights Pill */}
        <div className="grid-3" style={{ background: 'var(--bg-main)', padding: '1.25rem', borderRadius: 'var(--radius-md)', margin: '1.5rem 0' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Required Funding</span>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>{business.details.required_investment}</h3>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target Revenue (Y2)</span>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-hover)' }}>{business.details.expected_revenue}</h3>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Projected Net Profit</span>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--success)' }}>{business.details.expected_profit}</h3>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.4rem' }}>The Problem</h3>
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}>{business.details.problem}</p>
          </div>

          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.4rem' }}>The Solution & Product</h3>
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}>{business.details.solution}</p>
          </div>

          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.4rem' }}>Business Model & Monetization</h3>
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}>{business.details.business_model}</p>
          </div>

          <div style={{ borderTop: '1px solid var(--surface-border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <img
                src={business.owner?.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'}
                alt={business.owner?.name}
                style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{business.owner?.name}</h4>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{business.owner?.location}</span>
              </div>
            </div>

            <button className="btn btn-accent" onClick={() => alert('Deal Room Interest Sent! Opening Deal Room...')}>
              <TrendingUp size={16} /> Enter Deal Room & Request NDA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
