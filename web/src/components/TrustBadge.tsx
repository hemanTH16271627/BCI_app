import React from 'react';
import { TrustTier } from '../types';
import { ShieldCheck, Award, CheckCircle, Shield } from 'lucide-react';

interface TrustBadgeProps {
  score?: number;
  tier?: TrustTier;
  showScore?: boolean;
}

export const TrustBadge: React.FC<TrustBadgeProps> = ({ score = 50, tier = 'Verified', showScore = true }) => {
  const getIcon = () => {
    switch (tier) {
      case 'Elite': return <Award size={14} style={{ color: 'var(--accent-hover)' }} />;
      case 'Trusted': return <ShieldCheck size={14} style={{ color: 'var(--success)' }} />;
      case 'Verified': return <CheckCircle size={14} style={{ color: 'var(--badge-verified)' }} />;
      default: return <Shield size={14} style={{ color: 'var(--text-muted)' }} />;
    }
  };

  const className = `trust-badge ${tier.toLowerCase()}`;

  return (
    <span className={className} title={`Trust Score: ${score}/100 (${tier} Tier)`}>
      {getIcon()}
      {tier} {showScore && `(${score})`}
    </span>
  );
};
