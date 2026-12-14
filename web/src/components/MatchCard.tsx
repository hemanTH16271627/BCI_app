import React from 'react';
import { MatchItem } from '../types';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { TrustBadge } from './TrustBadge';

interface MatchCardProps {
  match: MatchItem;
  onAction?: (id: string, action: 'accept' | 'reject' | 'save') => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, onAction }) => {
  return (
    <div className="card" style={{ borderLeft: '4px solid var(--accent)', background: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDF8 100%)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} style={{ color: 'var(--accent-hover)' }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase' }}>
            AI Match Score: {match.score}%
          </span>
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          {match.type.replace('_', ' ↔ ').toUpperCase()}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
        {match.partnerProfile && (
          <img
            src={match.partnerProfile.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'}
            alt={match.partnerProfile.name || 'Partner'}
            style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--accent)' }}
          />
        )}
        <div>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{match.partnerProfile?.name || 'Potential Connection'}</h4>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{match.partnerProfile?.location}</span>
        </div>
      </div>

      {/* Match Reason Banner */}
      <div style={{ background: 'var(--accent-light)', border: '1px solid #FDE68A', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.85rem', color: '#92400E' }}>
        <strong>Why Matched:</strong> "{match.reason}"
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {onAction && (
          <>
            <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => onAction(match.id, 'accept')}>
              <CheckCircle2 size={14} /> Connect & Chat
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => onAction(match.id, 'save')}>
              Save
            </button>
          </>
        )}
      </div>
    </div>
  );
};
