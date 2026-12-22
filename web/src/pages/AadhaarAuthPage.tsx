import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AadhaarAuthPanel } from '../components/AadhaarAuthPanel';

export const AadhaarAuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  return (
    <div style={{ maxWidth: '560px', margin: '2rem auto', width: '100%' }}>
      <div className="card" style={{ padding: '2rem', background: '#FFFFFF' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', background: '#F3F4F6', padding: '0.3rem', borderRadius: '10px', marginBottom: '1.25rem' }}>
          <button
            type="button"
            onClick={() => setMode('login')}
            className="btn"
            style={{
              padding: '0.55rem',
              fontSize: '0.88rem',
              background: mode === 'login' ? '#FFFFFF' : 'transparent',
              color: mode === 'login' ? '#0F2D5E' : '#6B7280',
              boxShadow: mode === 'login' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Login with Demo Aadhaar
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className="btn"
            style={{
              padding: '0.55rem',
              fontSize: '0.88rem',
              background: mode === 'register' ? '#FFFFFF' : 'transparent',
              color: mode === 'register' ? '#0F2D5E' : '#6B7280',
              boxShadow: mode === 'register' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Register with Demo Aadhaar
          </button>
        </div>

        <AadhaarAuthPanel mode={mode} />

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Prefer Email OTP or Token login?{' '}
          <Link to="/login" style={{ fontWeight: 700, color: 'var(--primary)' }}>Go to Login</Link>
        </div>
      </div>
    </div>
  );
};
