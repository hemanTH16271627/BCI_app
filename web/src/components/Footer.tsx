import React from 'react';
import { ShieldCheck, Lock, FileText } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer style={{ background: 'var(--surface)', borderTop: '1px solid var(--surface-border)', padding: '2.5rem 1.5rem 1.5rem 1.5rem', marginTop: '3rem' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '2rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.5rem' }}>
              TieUP — Connect, Invest & Scale
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '400px' }}>
              India's trusted AI-powered ecosystem connecting Entrepreneurs, Investors, Resource Providers, and Job Seekers with multi-level KYC verification.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '3rem' }}>
            <div>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Ecosystem</h4>
              <ul style={{ listStyle: 'none', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <li>Business Ideas</li>
                <li>Investor Directory</li>
                <li>Resource Rentals</li>
                <li>Job Matching</li>
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Compliance</h4>
              <ul style={{ listStyle: 'none', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <li>DPDP Act 2023 Compliant</li>
                <li>RBI KYC Framework</li>
                <li>Indian IT Act 2000</li>
                <li>DPIIT Recognition</li>
              </ul>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--surface-border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={16} style={{ color: 'var(--success)' }} />
            <span>Encrypted Data Storage & Zero Raw Identity Exposure</span>
          </div>
          <div>
            © 2026 TieUP Platform India. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
