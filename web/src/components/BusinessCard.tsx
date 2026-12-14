import React from 'react';
import { BusinessIdea } from '../types';
import { TrustBadge } from './TrustBadge';
import { Building2, MapPin, Eye, ArrowUpRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BusinessCardProps {
  business: BusinessIdea;
  onExpressInterest?: (id: string) => void;
  onCompare?: (b: BusinessIdea) => void;
  isCompared?: boolean;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ business, onExpressInterest, onCompare, isCompared }) => {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: 'var(--primary-light)', color: 'var(--primary)', textTransform: 'uppercase' }}>
            {business.category} • {business.stage} Stage
          </span>
          <TrustBadge score={business.owner?.trustScore?.score} tier={business.owner?.trustScore?.tier} />
        </div>

        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          {business.title}
        </h3>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {business.details.problem}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', background: 'var(--bg-main)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Required Funding:</span>
            <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{business.details.required_investment}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Expected Profit (Y2):</span>
            <span style={{ fontWeight: 600, color: 'var(--success)' }}>{business.details.expected_profit}</span>
          </div>
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--surface-border)', paddingTop: '0.75rem', marginBottom: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <MapPin size={14} /> {business.owner?.location || 'India'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Eye size={14} /> {business.views_count} views
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to={`/businesses/${business.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
            View Pitch <ArrowUpRight size={14} />
          </Link>
          {onExpressInterest && (
            <button className="btn btn-accent btn-sm" onClick={() => onExpressInterest(business.id)}>
              <TrendingUp size={14} /> Invest Interest
            </button>
          )}
          {onCompare && (
            <button
              className={`btn btn-sm ${isCompared ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onCompare(business)}
              title="Compare side-by-side (up to 3)"
            >
              {isCompared ? 'Compared' : '+ Compare'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
