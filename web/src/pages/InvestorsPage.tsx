import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client';
import { InvestorProfile } from '../types';
import { InvestorCard } from '../components/InvestorCard';
import { Search, TrendingUp } from 'lucide-react';

export const InvestorsPage: React.FC = () => {
  const [investors, setInvestors] = useState<InvestorProfile[]>([]);

  useEffect(() => {
    fetchApi('/investors').then(d => setInvestors(d.investors || [])).catch(console.error);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>Verified Investor Directory</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Connect with Angel Investors, VC Funds, and Family Offices across India.</p>
      </div>

      <div className="grid-3">
        {investors.map(inv => (
          <InvestorCard key={inv.user_id} investor={inv} onConnect={(id) => alert(`Message thread opened with investor ${id}`)} />
        ))}
      </div>
    </div>
  );
};
