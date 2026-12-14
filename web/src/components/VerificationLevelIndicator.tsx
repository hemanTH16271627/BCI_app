import React from 'react';
import { Check, Clock, Lock } from 'lucide-react';

interface VerificationLevelIndicatorProps {
  currentLevel?: number; // 1 - 7
  levelsStatus?: { level: number; status: string }[];
}

export const VerificationLevelIndicator: React.FC<VerificationLevelIndicatorProps> = ({ levelsStatus = [] }) => {
  const levels = [
    { num: 1, label: 'Email' },
    { num: 2, label: 'Phone' },
    { num: 3, label: 'KYC' },
    { num: 4, label: 'PAN/Aadhaar' },
    { num: 5, label: 'Business' },
    { num: 6, label: 'Employment' },
    { num: 7, label: 'Financial' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          7-Level Verification Progress
        </span>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)' }}>
          {levelsStatus.filter(l => l.status === 'verified').length} / 7 Verified
        </span>
      </div>

      <div className="verification-stepper">
        {levels.map(l => {
          const found = levelsStatus.find(s => s.level === l.num);
          const status = found ? found.status : (l.num <= 2 ? 'verified' : 'unverified');

          return (
            <div
              key={l.num}
              className={`step-pill ${status}`}
              title={`Level ${l.num}: ${l.label} (${status.toUpperCase()})`}
            >
              {status === 'verified' ? <Check size={14} /> : status === 'pending' ? <Clock size={14} /> : <Lock size={12} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
