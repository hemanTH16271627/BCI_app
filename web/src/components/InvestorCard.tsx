import React from 'react';
import { InvestorProfile } from '../types';
import { TrustBadge } from './TrustBadge';
import { TrendingUp, MapPin, CheckCircle, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

interface InvestorCardProps {
  investor: InvestorProfile;
  onConnect?: (userId: string) => void;
}

export const InvestorCard: React.FC<InvestorCardProps> = ({ investor, onConnect }) => {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <img
            src={investor.photo_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2'}
            alt={investor.name || 'Investor'}
            style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{investor.name}</h3>
            <TrustBadge score={investor.trustScore?.score} tier={investor.trustScore?.tier} />
          </div>
        </div>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          {investor.bio}
        </p>

        <div style={{ background: 'var(--bg-main)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Ticket Size Range:</span>
            <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
              ₹{(investor.min_investment / 100000).toFixed(0)}L - ₹{(investor.max_investment / 10000000).toFixed(1)}Cr
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Risk Appetite:</span>
            <span style={{ fontWeight: 600, color: 'var(--accent-hover)' }}>{investor.risk_appetite}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem' }}>
          {investor.industries?.map((ind, idx) => (
            <span key={idx} style={{ fontSize: '0.75rem', background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 600 }}>
              {ind}
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Link to={`/investors/${investor.user_id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
          View Portfolio
        </Link>
        {onConnect && (
          <button className="btn btn-primary btn-sm" onClick={() => onConnect(investor.user_id)}>
            <MessageSquare size={14} /> Connect
          </button>
        )}
      </div>
    </div>
  );
};
