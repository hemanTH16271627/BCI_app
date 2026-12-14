import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, Trash2, Key } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { profile, logout } = useAuth();

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card">
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1.5rem' }}>
          Account & DPDP Act Privacy Settings
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem' }}>Two-Factor Authentication (2FA)</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Enforce TOTP authenticator app or Phone OTP verification on every login.
            </p>
            <button className="btn btn-outline btn-sm">Configure 2FA Authenticator</button>
          </div>

          <div style={{ borderTop: '1px solid var(--surface-border)', paddingTop: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem' }}>Privacy & Data Rights (DPDP Act 2023)</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              You have the right to revoke consent and request complete deletion of your profile history and document vault files.
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-outline btn-sm">Download Data Archive</button>
              <button className="btn btn-outline btn-sm" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => alert('Account deletion request initiated per DPDP Act 2023.')}>
                <Trash2 size={14} /> Request Permanent Data Deletion
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
