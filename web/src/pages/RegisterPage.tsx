import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Building2, TrendingUp, Truck, Briefcase, AlertCircle, ShieldCheck, ArrowRight, ArrowLeft, CheckCircle2, RefreshCw, Mail, Fingerprint } from 'lucide-react';
import { AadhaarAuthPanel } from '../components/AadhaarAuthPanel';

const ROLE_OPTIONS: { r: UserRole; label: string; desc: string; icon: React.ReactNode }[] = [
  { r: 'entrepreneur', label: 'Entrepreneur', desc: 'Publish business ideas & pitch investors', icon: <Building2 size={20} /> },
  { r: 'investor', label: 'Investor', desc: 'Discover opportunities & execute deals', icon: <TrendingUp size={20} /> },
  { r: 'resource_provider', label: 'Resource Provider', desc: 'Rent vehicles, space & machinery', icon: <Truck size={20} /> },
  { r: 'job_seeker', label: 'Job Seeker', desc: 'Apply to verified startup tech jobs', icon: <Briefcase size={20} /> }
];

export const RegisterPage: React.FC = () => {
  const { sendOtp, register, role: activeRole } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [regMethod, setRegMethod] = useState<'email' | 'aadhaar'>('email');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Bengaluru, Karnataka');
  const [role, setRole] = useState<UserRole>(activeRole === 'admin' ? 'entrepreneur' : activeRole);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const paramRole = searchParams.get('role') as UserRole | null;
    if (paramRole && ROLE_OPTIONS.some(item => item.r === paramRole)) {
      setRole(paramRole);
    }
  }, [searchParams]);

  const requestRegistrationOtp = async () => {
    setError(null);
    if (!name.trim() || !email.trim()) {
      setError('Full legal name and email address are required.');
      return;
    }
    setLoading(true);
    try {
      const res = await sendOtp(email.trim(), 'register', name.trim());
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

  const handleContinueToOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestRegistrationOtp();
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        location: location.trim() || 'Bengaluru, Karnataka',
        role,
        otp: otp.trim(),
        otpToken
      });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '620px', margin: '2rem auto', width: '100%' }}>
      <div className="card" style={{ padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ display: 'inline-flex', background: 'var(--primary-light)', padding: '12px', borderRadius: '50%', color: 'var(--primary)', marginBottom: '0.85rem' }}>
            <ShieldCheck size={30} />
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.35rem' }}>
            Create Your Verified TieUP Account
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Select your ecosystem role and verify your email with a 6-digit OTP.
          </p>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.75rem 0.9rem', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Method Switcher */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', background: 'var(--bg-main)', padding: '0.3rem', borderRadius: 'var(--radius-md)', marginBottom: '1.35rem' }}>
          <button
            type="button"
            onClick={() => {
              setRegMethod('email');
              setError(null);
            }}
            className="btn"
            style={{
              padding: '0.55rem',
              fontSize: '0.85rem',
              background: regMethod === 'email' ? 'var(--surface)' : 'transparent',
              color: regMethod === 'email' ? 'var(--primary)' : 'var(--text-muted)',
              boxShadow: regMethod === 'email' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <Mail size={15} /> Email OTP Registration
          </button>
          <button
            type="button"
            onClick={() => {
              setRegMethod('aadhaar');
              setError(null);
            }}
            className="btn"
            style={{
              padding: '0.55rem',
              fontSize: '0.85rem',
              background: regMethod === 'aadhaar' ? 'var(--surface)' : 'transparent',
              color: regMethod === 'aadhaar' ? '#C8102E' : 'var(--text-muted)',
              boxShadow: regMethod === 'aadhaar' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <Fingerprint size={15} /> Aadhaar Demo OTP
          </button>
        </div>

        {regMethod === 'aadhaar' ? (
          <AadhaarAuthPanel mode="register" defaultRole={role} />
        ) : !otpStep ? (
          <form onSubmit={handleContinueToOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.45rem' }}>Select Ecosystem Role</label>
              <div className="grid-2" style={{ gap: '0.75rem' }}>
                {ROLE_OPTIONS.map(item => (
                  <div
                    key={item.r}
                    onClick={() => setRole(item.r)}
                    style={{
                      border: `2px solid ${role === item.r ? 'var(--primary)' : 'var(--surface-border)'}`,
                      background: role === item.r ? 'var(--primary-light)' : 'var(--surface)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.95rem',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.3rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700 }}>
                      {item.icon} {item.label}
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid-2" style={{ gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>Full Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HEMANTH PANUGANTI"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="name@company.in"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)' }}
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>Mobile Number (Optional)</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>City &amp; State</label>
                <input
                  type="text"
                  placeholder="Bengaluru, Karnataka"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)' }}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-accent" style={{ padding: '0.85rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Sending OTP...' : 'Send OTP & Continue'} <ArrowRight size={17} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleCompleteRegistration} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ background: 'var(--primary-light)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div>
                  Verifying <strong>{name}</strong> ({email}) as <strong>{role.replace('_', ' ')}</strong>
                </div>
                {deliveryInfo && <div style={{ marginTop: '0.25rem', fontSize: '0.8rem' }}>{deliveryInfo}</div>}
              </div>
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

            <button type="submit" disabled={loading} className="btn btn-accent" style={{ padding: '0.85rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Creating Account...' : 'Verify OTP & Complete Registration'}
            </button>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                type="button"
                disabled={loading}
                onClick={requestRegistrationOtp}
                className="btn btn-outline"
                style={{ flex: 1, padding: '0.65rem', fontSize: '0.85rem' }}
              >
                <RefreshCw size={15} /> Resend OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpStep(false);
                  setError(null);
                  setDeliveryInfo(null);
                }}
                className="btn btn-outline"
                style={{ flex: 1, padding: '0.65rem', fontSize: '0.85rem' }}
              >
                <ArrowLeft size={15} /> Back to Details
              </button>
            </div>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          Already have a TieUP account?{' '}
          <Link to="/login" style={{ fontWeight: 700, color: 'var(--primary)' }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};
