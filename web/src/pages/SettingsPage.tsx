import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Trash2, Fingerprint, CheckCircle2, AlertCircle } from 'lucide-react';
import { TrustBadge } from '../components/TrustBadge';

export const SettingsPage: React.FC = () => {
  const { user, profile, role, trustScore, aadhaarStatus, refreshAadhaarStatus } = useAuth();

  useEffect(() => {
    if (user?.id) {
      refreshAadhaarStatus(user.id);
    }
  }, [user?.id]);

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Profile & Authentication Status Card */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)' }}>
              Profile &amp; Authentication Status
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {profile?.name || 'Guest'} • {user?.email || 'Not signed in'} • Role: {role.toUpperCase()}
            </p>
          </div>
          <TrustBadge score={trustScore?.score} tier={trustScore?.tier} />
        </div>

        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 'var(--radius-md)', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: aadhaarStatus?.verified ? '#ECFDF5' : '#FEF2F2', color: aadhaarStatus?.verified ? '#16A34A' : '#C8102E', padding: '9px', borderRadius: '10px', display: 'flex' }}>
              <Fingerprint size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.95rem', color: '#0F2D5E' }}>
                <span>Simulated Aadhaar Verification:</span>
                {aadhaarStatus?.verified ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#166534', background: '#ECFDF5', padding: '2px 8px', borderRadius: '999px', fontSize: '0.76rem' }}>
                    <CheckCircle2 size={13} /> VERIFIED
                  </span>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#B91C1C', background: '#FEF2F2', padding: '2px 8px', borderRadius: '999px', fontSize: '0.76rem' }}>
                    <AlertCircle size={13} /> UNVERIFIED
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {aadhaarStatus?.verified
                  ? `Masked Test ID: ${aadhaarStatus.maskedAadhaar || 'XXXX-XXXX-XXXX'} (Simulated demo badge)`
                  : 'Complete Simulated Aadhaar OTP verification to mark your profile verified.'}
              </div>
            </div>
          </div>

          <Link to="/aadhaar-auth" className="btn btn-primary btn-sm">
            <ShieldCheck size={14} /> {aadhaarStatus?.verified ? 'Manage Demo Aadhaar' : 'Verify Now'}
          </Link>
        </div>
      </div>

      {/* Account & Privacy Settings */}
      <div className="card">
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1.25rem' }}>
          Account &amp; DPDP Act Privacy Settings
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem' }}>Two-Factor Authentication (2FA)</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Enforce Email OTP, Auth Token, or Simulated Aadhaar OTP verification on login.
            </p>
            <Link to="/aadhaar-auth" className="btn btn-outline btn-sm">Open Simulated Aadhaar Verification</Link>
          </div>

          <div style={{ borderTop: '1px solid var(--surface-border)', paddingTop: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem' }}>Privacy &amp; Data Rights (DPDP Act 2023)</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              You have the right to revoke consent and request complete deletion of your profile history and document vault files.
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm">Download Data Archive</button>
              <button type="button" className="btn btn-outline btn-sm" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => alert('Account deletion request initiated per DPDP Act 2023.')}>
                <Trash2 size={14} /> Request Permanent Data Deletion
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
