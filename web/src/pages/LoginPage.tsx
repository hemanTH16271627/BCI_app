import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Phone, KeyRound, Fingerprint, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { AadhaarAuthPanel } from '../components/AadhaarAuthPanel';

const DEMO_ACCOUNTS = [
  { label: 'Entrepreneur', email: 'manthupanuganti@gmail.com' },
  { label: 'Investor', email: 'ananya.sharma@bluestarcap.in' },
  { label: 'Resource Provider', email: 'vikram.logistics@chennai.in' },
  { label: 'Job Seeker', email: 'priya.dev@techhyd.in' },
  { label: 'Admin', email: 'admin@tieup.in' }
];

type AuthTab = 'otp' | 'token' | 'aadhaar';

export const LoginPage: React.FC = () => {
  const { sendOtp, login, loginWithToken } = useAuth();
  const navigate = useNavigate();

  const [authTab, setAuthTab] = useState<AuthTab>('otp');
  const [identifier, setIdentifier] = useState('manthupanuganti@gmail.com');
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState<string | null>(null);
  const [authTokenInput, setAuthTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestOtp = async () => {
    setError(null);
    if (!identifier.trim()) {
      setError('Please enter your registered email address or mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await sendOtp(identifier.trim(), 'login');
      setOtpToken(res.otpToken);
      setDeliveryInfo(res.message);
      setOtp(res.devOtp || '');
      setOtpStep(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to send verification OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestOtp();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(identifier.trim(), otp.trim(), otpToken);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Unable to verify OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTokenLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!authTokenInput.trim()) {
      setError('Please paste a valid TieUP JWT or email Auth Token.');
      return;
    }
    setLoading(true);
    try {
      await loginWithToken(authTokenInput.trim());
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Token authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: authTab === 'aadhaar' ? '560px' : '470px', margin: '2.5rem auto', width: '100%' }}>
      <div className="card" style={{ padding: '2.5rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', background: 'var(--primary-light)', padding: '12px', borderRadius: '50%', color: 'var(--primary)', marginBottom: '0.85rem' }}>
            <ShieldCheck size={32} />
          </div>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--primary)' }}>Sign In to TieUP</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
            Email OTP &amp; Token Authentication
          </p>
        </div>

        {/* Auth Method Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.45rem', background: 'var(--bg-main)', padding: '0.3rem', borderRadius: 'var(--radius-md)', marginBottom: '1.35rem' }}>
          <button
            type="button"
            onClick={() => {
              setAuthTab('otp');
              setError(null);
            }}
            className="btn"
            style={{
              padding: '0.55rem 0.4rem',
              fontSize: '0.82rem',
              background: authTab === 'otp' ? 'var(--surface)' : 'transparent',
              color: authTab === 'otp' ? 'var(--primary)' : 'var(--text-muted)',
              boxShadow: authTab === 'otp' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <Mail size={15} /> Email / OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('aadhaar');
              setError(null);
            }}
            className="btn"
            style={{
              padding: '0.55rem 0.4rem',
              fontSize: '0.82rem',
              background: authTab === 'aadhaar' ? 'var(--surface)' : 'transparent',
              color: authTab === 'aadhaar' ? '#C8102E' : 'var(--text-muted)',
              boxShadow: authTab === 'aadhaar' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <Fingerprint size={15} /> Aadhaar Demo
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('token');
              setError(null);
            }}
            className="btn"
            style={{
              padding: '0.55rem 0.4rem',
              fontSize: '0.82rem',
              background: authTab === 'token' ? 'var(--surface)' : 'transparent',
              color: authTab === 'token' ? 'var(--primary)' : 'var(--text-muted)',
              boxShadow: authTab === 'token' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <KeyRound size={15} /> Auth Token
          </button>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.75rem 0.9rem', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {authTab === 'aadhaar' ? (
          <AadhaarAuthPanel mode="login" />
        ) : authTab === 'token' ? (
          <form onSubmit={handleTokenLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                One-Time Email Auth Token or Bearer JWT
              </label>
              <textarea
                rows={4}
                required
                placeholder="Paste the auth token from your verification email or your session JWT..."
                value={authTokenInput}
                onChange={e => setAuthTokenInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--surface-border)',
                  fontSize: '0.84rem',
                  fontFamily: 'var(--font-mono)',
                  resize: 'vertical'
                }}
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Validating Token...' : 'Authenticate with Token'} <ArrowRight size={16} />
            </button>
          </form>
        ) : !otpStep ? (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                Email Address or Mobile Number
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                  {identifier.includes('@') ? <Mail size={17} /> : <Phone size={17} />}
                </span>
                <input
                  type="text"
                  required
                  placeholder="manthupanuganti@gmail.com or +919876543210"
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.75rem 0.75rem 2.4rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--surface-border)',
                    fontSize: '0.95rem'
                  }}
                />
              </div>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.45rem' }}>
                Quick-fill Demo Account:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setIdentifier(acc.email);
                      setError(null);
                    }}
                    className="btn btn-outline"
                    style={{
                      padding: '0.25rem 0.6rem',
                      fontSize: '0.76rem',
                      borderColor: identifier === acc.email ? 'var(--primary)' : 'var(--surface-border)',
                      background: identifier === acc.email ? 'var(--primary-light)' : 'var(--surface)',
                      color: identifier === acc.email ? 'var(--primary)' : 'var(--text-muted)'
                    }}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Sending OTP...' : 'Send Verification OTP'} <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div style={{ background: 'var(--primary-light)', padding: '0.8rem 0.95rem', borderRadius: 'var(--radius-md)', fontSize: '0.84rem', color: 'var(--primary)', display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{deliveryInfo || `OTP sent to ${identifier}`}</span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                Enter 6-Digit Verification OTP
              </label>
              <input
                type="text"
                maxLength={6}
                required
                placeholder="6-digit code"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--primary)',
                  fontSize: '1.25rem',
                  textAlign: 'center',
                  letterSpacing: '6px',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-accent" style={{ width: '100%', padding: '0.8rem', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Verifying & Signing In...' : 'Verify & Enter Dashboard'}
            </button>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button
                type="button"
                disabled={loading}
                onClick={requestOtp}
                className="btn btn-outline"
                style={{ flex: 1, padding: '0.6rem', fontSize: '0.84rem' }}
              >
                <RefreshCw size={14} /> Resend OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpStep(false);
                  setError(null);
                  setDeliveryInfo(null);
                }}
                className="btn btn-outline"
                style={{ flex: 1, padding: '0.6rem', fontSize: '0.84rem' }}
              >
                <ArrowLeft size={14} /> Change Email
              </button>
            </div>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          Don&apos;t have an account?{' '}
          <Link to="/register" style={{ fontWeight: 700, color: 'var(--primary)' }}>
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};
