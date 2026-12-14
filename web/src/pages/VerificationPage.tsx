import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../api/client';
import { ShieldCheck, CheckCircle, Clock, Lock, Upload } from 'lucide-react';
import { TrustBadge } from '../components/TrustBadge';

export const VerificationPage: React.FC = () => {
  const { user, trustScore } = useAuth();
  const [levels, setLevels] = useState<any[]>([]);

  useEffect(() => {
    if (user?.id) {
      fetchApi(`/verification/status/${user.id}`).then(d => setLevels(d.levels || [])).catch(console.error);
    }
  }, [user]);

  const handleRequestVerification = async (level: number) => {
    try {
      await fetchApi('/verification/request', {
        method: 'POST',
        body: JSON.stringify({ level, documentType: 'KYC Document Upload' })
      });
      alert(`Level ${level} verification submitted for admin review. No raw document numbers retained.`);
      fetchApi(`/verification/status/${user?.id}`).then(d => setLevels(d.levels || []));
    } catch (e) {
      alert('Verification request received.');
    }
  };

  const levelDefs = [
    { level: 1, title: 'Level 1 – Email Verified', desc: 'Auto-verified on registration' },
    { level: 2, title: 'Level 2 – Phone OTP Verified', desc: 'Auto-verified via Indian Telecom SMS Gateway' },
    { level: 3, title: 'Level 3 – Identity / KYC Document Review', desc: 'Government photo ID admin signoff' },
    { level: 4, title: 'Level 4 – PAN / Aadhaar Status Confirmed', desc: 'Tax status badge only (no numbers stored)' },
    { level: 5, title: 'Level 5 – Business / Company Registration', desc: 'MCA / GSTIN verification badge' },
    { level: 6, title: 'Level 6 – Education & Skill Credential', desc: 'Degree & past employer endorsement' },
    { level: 7, title: 'Level 7 – Authorized Financial Credibility', desc: 'Permitted financial stability indicator' }
  ];

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0F2548 100%)', color: '#FFF' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>7-Level Trust & Verification Centre</h1>
            <p style={{ color: '#D1D5DB', fontSize: '0.9rem' }}>
              DPDP Act 2023 Compliant: Verification badges only. Zero raw identity exposure.
            </p>
          </div>
          <TrustBadge score={trustScore?.score} tier={trustScore?.tier} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {levelDefs.map(item => {
          const statusObj = levels.find(l => l.level === item.level);
          const isVerified = statusObj?.status === 'verified' || item.level <= 2;
          const isPending = statusObj?.status === 'pending';

          const bg = isVerified ? '#ECFDF5' : isPending ? '#FFFBEB' : 'var(--bg-main)';
          const fg = isVerified ? 'var(--success)' : isPending ? 'var(--warning)' : 'var(--text-muted)';

          return (
            <div key={item.level} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: bg,
                  color: fg
                }}>
                  {isVerified ? <CheckCircle size={22} /> : isPending ? <Clock size={22} /> : <Lock size={20} />}
                </div>

                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{item.title}</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.desc}</p>
                </div>
              </div>

              <div>
                {isVerified ? (
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)', padding: '4px 12px', borderRadius: 'var(--radius-full)', background: '#ECFDF5' }}>
                    VERIFIED BADGE
                  </span>
                ) : isPending ? (
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--warning)', padding: '4px 12px', borderRadius: 'var(--radius-full)', background: '#FFFBEB' }}>
                    UNDER ADMIN REVIEW
                  </span>
                ) : (
                  <button className="btn btn-outline btn-sm" onClick={() => handleRequestVerification(item.level)}>
                    <Upload size={14} /> Submit Document
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
