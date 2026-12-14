import React from 'react';
import { BusinessIdea } from '../types';
import { X, Check, Award } from 'lucide-react';
import { TrustBadge } from './TrustBadge';

interface ComparisonModalProps {
  items: BusinessIdea[];
  isOpen: boolean;
  onClose: () => void;
  onRemove: (id: string) => void;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({ items, isOpen, onClose, onRemove }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: '900px' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--surface-border)', paddingBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Side-by-Side Business Opportunity Comparison ({items.length}/3)</h3>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
            No businesses selected for comparison yet. Click "+ Compare" on up to 3 business cards.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-main)' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left', width: '20%' }}>Metric</th>
                  {items.map(b => (
                    <th key={b.id} style={{ padding: '0.75rem', textAlign: 'left', width: `${80 / items.length}%` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{b.title}</span>
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }} onClick={() => onRemove(b.id)}>
                          <X size={16} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--surface-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Category & Stage</td>
                  {items.map(b => (
                    <td key={b.id} style={{ padding: '0.75rem' }}>{b.category} • {b.stage}</td>
                  ))}
                </tr>
                <tr style={{ borderBottom: '1px solid var(--surface-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Trust Score</td>
                  {items.map(b => (
                    <td key={b.id} style={{ padding: '0.75rem' }}>
                      <TrustBadge score={b.owner?.trustScore?.score} tier={b.owner?.trustScore?.tier} />
                    </td>
                  ))}
                </tr>
                <tr style={{ borderBottom: '1px solid var(--surface-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Funding Ask</td>
                  {items.map(b => (
                    <td key={b.id} style={{ padding: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {b.details.required_investment}
                    </td>
                  ))}
                </tr>
                <tr style={{ borderBottom: '1px solid var(--surface-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Expected Profit</td>
                  {items.map(b => (
                    <td key={b.id} style={{ padding: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>
                      {b.details.expected_profit}
                    </td>
                  ))}
                </tr>
                <tr style={{ borderBottom: '1px solid var(--surface-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Problem Solved</td>
                  {items.map(b => (
                    <td key={b.id} style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {b.details.problem}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
