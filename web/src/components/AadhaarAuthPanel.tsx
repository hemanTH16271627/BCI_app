import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Fingerprint,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { fetchApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface AadhaarAuthPanelProps {
  mode: 'login' | 'register';
  defaultRole?: UserRole;
  onSuccessRedirect?: string;
}

const AADHAAR_BLUE = '#0F2D5E';
const AADHAAR_RED = '#C8102E';

export const AadhaarAuthPanel: React.FC<AadhaarAuthPanelProps> = ({
  mode,
  defaultRole = 'entrepreneur',
  onSuccessRedirect = '/dashboard'
}) => {
  const { completeSessionAuth } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'input' | 'otp' | 'verified'>('input');
  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [consent, setConsent] = useState(false);

  // Registration-only fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Bengaluru, Karnataka');
  const [role, setRole] = useState<UserRole>(defaultRole === 'admin' ? 'entrepreneur' : defaultRole);

  // OTP challenge state
  const [challengeId, setChallengeId] = useState('');
  const [maskedAadhaar, setMaskedAadhaar] = useState('');
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [otpBoxes, setOtpBoxes] = useState<string[]>(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [attemptsRemaining, setAttemptsRemaining] = useState<number>(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const boxRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (defaultRole !== 'admin') setRole(defaultRole);
  }, [defaultRole]);

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const formattedAadhaar = aadhaarDigits.replace(/(\d{4})(?=\d)/g, '$1 ');

  const handleAadhaarChange = (val: string) => {
    const onlyDigits = val.replace(/\D/g, '').slice(0, 12);
    setAadhaarDigits(onlyDigits);
    setError(null);
  };

  const requestOtp = async () => {
    setError(null);
    setSuccessMsg(null);

    if (!/^\d{12}$/.test(aadhaarDigits)) {
      setError('Please enter a valid 12-digit fictional test Aadhaar number.');
      return;
    }
    if (!consent) {
      setError('Please accept the user consent and authorization checkbox to continue.');
      return;
    }
    if (mode === 'register' && (!name.trim() || !email.trim())) {
      setError('Full legal name and email address are required for registration.');
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, any> = {
        aadhaarNumber: aadhaarDigits,
        consent: true,
        mode
      };
      if (mode === 'register') {
        payload.name = name.trim();
        payload.email = email.trim();
        payload.role = role;
        payload.location = location.trim() || 'Bengaluru, Karnataka';
      }

      const data = await fetchApi('/aadhaar/send-otp', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      setChallengeId(data.challengeId);
      setMaskedAadhaar(data.maskedAadhaar);
      setDemoOtp(data.demoOtp || null);
      setSecondsLeft(data.expiresInSeconds || 60);
      setAttemptsRemaining(data.attemptsRemaining ?? 5);
      setOtpBoxes(['', '', '', '', '', '']);
      // Clear raw 12-digit Aadhaar from component memory once submitted
      setAadhaarDigits('');
      setStep('otp');
      setTimeout(() => boxRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      setError(err?.message || 'Unable to generate simulated Aadhaar OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestOtp();
  };

  const handleBoxChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const next = [...otpBoxes];
      next[idx] = '';
      setOtpBoxes(next);
      return;
    }

    // Handle multi-digit paste
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setOtpBoxes(next);
      const focusIdx = Math.min(5, chars.length - 1);
      boxRefs.current[focusIdx]?.focus();
      setError(null);
      return;
    }

    const next = [...otpBoxes];
    next[idx] = clean[0];
    setOtpBoxes(next);
    setError(null);
    if (idx < 5) {
      boxRefs.current[idx + 1]?.focus();
    }
  };

  const handleBoxKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpBoxes[idx] && idx > 0) {
      boxRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const otp = otpBoxes.join('');

    if (secondsLeft <= 0) {
      setError('This simulated OTP has expired after 60 seconds. Click Resend OTP to generate a new code.');
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter all 6 digits of the verification OTP.');
      return;
    }

    setLoading(true);
    try {
      const data = await fetchApi('/aadhaar/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ challengeId, otp })
      });

      completeSessionAuth(data);
      setStep('verified');
      setSuccessMsg(`Simulated Aadhaar (${data.verificationStatus?.maskedAadhaar || maskedAadhaar}) verified! Redirecting to dashboard...`);
      setTimeout(() => {
        navigate(onSuccessRedirect);
      }, 900);
    } catch (err: any) {
      if (typeof err?.message === 'string' && err.message.includes('attempt')) {
        setAttemptsRemaining(prev => Math.max(0, prev - 1));
      }
      setError(err?.message || 'Incorrect or expired OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (secondsLeft > 0 || loading) return;
    setError(null);
    setLoading(true);
    try {
      const data = await fetchApi('/aadhaar/send-otp', {
        method: 'POST',
        body: JSON.stringify({
          resendChallengeId: challengeId,
          consent: true,
          mode
        })
      });
      setChallengeId(data.challengeId);
      setMaskedAadhaar(data.maskedAadhaar);
      setDemoOtp(data.demoOtp || null);
      setSecondsLeft(data.expiresInSeconds || 60);
      setAttemptsRemaining(data.attemptsRemaining ?? 5);
      setOtpBoxes(['', '', '', '', '', '']);
      setTimeout(() => boxRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      setError(err?.message || 'Unable to resend simulated OTP.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoOtp = () => {
    if (!demoOtp || demoOtp.length !== 6) return;
    setOtpBoxes(demoOtp.split(''));
    setError(null);
  };

  const stepIndex = step === 'input' ? 1 : step === 'otp' ? 2 : 3;

  return (
    <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid #E5E7EB', padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Top Aadhaar-Inspired Accent Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `2px solid ${AADHAAR_RED}`, paddingBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ background: '#FEE2E2', color: AADHAAR_RED, padding: '8px', borderRadius: '10px', display: 'flex' }}>
            <Fingerprint size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.02rem', color: AADHAAR_BLUE }}>
              Simulated Aadhaar OTP {mode === 'register' ? 'Registration' : 'Login'}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>
              Demo Identity Verification • Zero Plaintext Storage
            </div>
          </div>
        </div>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: '999px', background: '#EFF6FF', color: AADHAAR_BLUE, border: '1px solid #BFDBFE' }}>
          SIMULATED DEMO
        </span>
      </div>

      {/* Progress Stepper */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
        {[
          { num: 1, label: '12-Digit Input' },
          { num: 2, label: '6-Digit OTP' },
          { num: 3, label: 'Verified' }
        ].map(item => {
          const active = stepIndex >= item.num;
          return (
            <div
              key={item.num}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.55rem',
                borderRadius: '8px',
                background: active ? '#EFF6FF' : '#F9FAFB',
                border: `1px solid ${active ? AADHAAR_BLUE : '#E5E7EB'}`,
                fontSize: '0.74rem',
                fontWeight: active ? 700 : 500,
                color: active ? AADHAAR_BLUE : '#6B7280'
              }}
            >
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.7rem',
                  background: stepIndex > item.num ? '#16A34A' : active ? AADHAAR_RED : '#D1D5DB',
                  color: '#FFFFFF',
                  flexShrink: 0
                }}
              >
                {stepIndex > item.num ? '✓' : item.num}
              </span>
              <span>{item.label}</span>
            </div>
          );
        })}
      </div>

      {/* Mandatory Simulation Disclaimer */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B', borderRadius: '10px', padding: '0.7rem 0.85rem', fontSize: '0.78rem', lineHeight: 1.45 }}>
        <ShieldAlert size={17} style={{ flexShrink: 0, marginTop: '2px', color: AADHAAR_RED }} />
        <span>
          <strong>Demo Aadhaar Authentication</strong> – This is a simulated identity verification system. It is not connected to UIDAI and does not perform official Aadhaar authentication. Use fictional test numbers only.
        </span>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FCA5A5', borderRadius: '10px', padding: '0.7rem 0.85rem', fontSize: '0.84rem' }}>
          <AlertCircle size={17} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#ECFDF5', color: '#166534', border: '1px solid #86EFAC', borderRadius: '10px', padding: '0.75rem 0.9rem', fontSize: '0.86rem', fontWeight: 600 }}>
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>{successMsg}</span>
        </div>
      )}

      {step === 'input' && (
        <form onSubmit={handleSendSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mode === 'register' && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: AADHAAR_BLUE, marginBottom: '0.35rem' }}>
                  Ecosystem Role
                </label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as UserRole)}
                  style={{ width: '100%', padding: '0.68rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.9rem', background: '#FFFFFF' }}
                >
                  <option value="entrepreneur">Entrepreneur</option>
                  <option value="investor">Investor</option>
                  <option value="resource_provider">Resource Provider</option>
                  <option value="job_seeker">Job Seeker</option>
                </select>
              </div>

              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: AADHAAR_BLUE, marginBottom: '0.35rem' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. HEMANTH PANUGANTI"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    style={{ width: '100%', padding: '0.68rem', borderRadius: '8px', border: '1px solid #D1D5DB' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: AADHAAR_BLUE, marginBottom: '0.35rem' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    style={{ width: '100%', padding: '0.68rem', borderRadius: '8px', border: '1px solid #D1D5DB' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: AADHAAR_BLUE, marginBottom: '0.35rem' }}>
                  City &amp; State
                </label>
                <input
                  type="text"
                  placeholder="Bengaluru, Karnataka"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  style={{ width: '100%', padding: '0.68rem', borderRadius: '8px', border: '1px solid #D1D5DB' }}
                />
              </div>
            </>
          )}

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <label style={{ fontSize: '0.84rem', fontWeight: 700, color: AADHAAR_BLUE }}>
                12-Digit Fictional Test Aadhaar Number *
              </label>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: aadhaarDigits.length === 12 ? '#16A34A' : '#6B7280' }}>
                {aadhaarDigits.length} / 12 digits
              </span>
            </div>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="1234 5678 9012"
              value={formattedAadhaar}
              onChange={e => handleAadhaarChange(e.target.value)}
              style={{
                width: '100%',
                padding: '0.8rem 0.95rem',
                borderRadius: '10px',
                border: `2px solid ${aadhaarDigits.length === 12 ? AADHAAR_BLUE : '#D1D5DB'}`,
                fontSize: '1.1rem',
                letterSpacing: '2px',
                fontFamily: 'var(--font-mono)',
                background: '#FFFFFF'
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.45rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Fictional test IDs:</span>
              <button
                type="button"
                onClick={() => handleAadhaarChange(mode === 'login' ? '123456789012' : '999988887777')}
                className="btn btn-outline"
                style={{ padding: '0.2rem 0.55rem', fontSize: '0.74rem', borderColor: '#BFDBFE', color: AADHAAR_BLUE }}
              >
                {mode === 'login' ? 'Use 1234 5678 9012 (Demo Login)' : 'Use 9999 8888 7777 (New Test ID)'}
              </button>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.81rem', color: '#374151', cursor: 'pointer', background: '#F8FAFC', padding: '0.7rem', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
            <input
              type="checkbox"
              checked={consent}
              onChange={e => {
                setConsent(e.target.checked);
                setError(null);
              }}
              style={{ marginTop: '3px', width: '16px', height: '16px', accentColor: AADHAAR_BLUE }}
            />
            <span>
              I give my consent for simulated Aadhaar demo verification. I understand this demonstration hashes test identifiers only and never stores raw Aadhaar numbers or connects to UIDAI.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="btn"
            style={{
              width: '100%',
              padding: '0.85rem',
              background: `linear-gradient(135deg, ${AADHAAR_BLUE} 0%, #1E40AF 100%)`,
              color: '#FFFFFF',
              fontWeight: 700,
              borderRadius: '10px',
              opacity: loading ? 0.75 : 1
            }}
          >
            {loading ? (
              <>
                <Loader2 size={17} style={{ animation: 'spin 1s linear infinite' }} /> Generating Demo OTP...
              </>
            ) : (
              <>
                Send OTP <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '10px', padding: '0.75rem 0.9rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.84rem', color: AADHAAR_BLUE }}>
              Masked Test Aadhaar: <strong style={{ fontFamily: 'var(--font-mono)' }}>{maskedAadhaar}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 700, color: secondsLeft > 0 ? AADHAAR_BLUE : AADHAAR_RED }}>
              <Clock size={15} />
              <span>{secondsLeft > 0 ? `Expires in 00:${String(secondsLeft).padStart(2, '0')}` : 'OTP Expired'}</span>
            </div>
          </div>

          {demoOtp && (
            <div style={{ background: '#FFFBEB', border: '1px dashed #F59E0B', borderRadius: '10px', padding: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#B45309', textTransform: 'uppercase' }}>
                  Developer / Demo Mode — Simulated OTP (No SMS sent)
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '5px', fontFamily: 'var(--font-mono)', color: AADHAAR_BLUE, marginTop: '2px' }}>
                  {demoOtp}
                </div>
              </div>
              <button
                type="button"
                onClick={fillDemoOtp}
                className="btn btn-outline"
                style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem', borderColor: '#F59E0B', color: '#92400E', background: '#FFFFFF' }}
              >
                Auto-fill Demo OTP
              </button>
            </div>
          )}

          {secondsLeft <= 0 && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', borderRadius: '8px', padding: '0.65rem 0.85rem', fontSize: '0.82rem', fontWeight: 600 }}>
              The 60-second simulated OTP has expired. Click <strong>Resend OTP</strong> below to generate a fresh code.
            </div>
          )}

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
              <label style={{ fontSize: '0.84rem', fontWeight: 700, color: AADHAAR_BLUE }}>
                Enter 6-Digit Verification OTP
              </label>
              <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>
                Attempts left: {attemptsRemaining}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.5rem' }}>
              {otpBoxes.map((digit, idx) => (
                <input
                  key={idx}
                  ref={el => {
                    boxRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  aria-label={`OTP digit ${idx + 1}`}
                  value={digit}
                  onChange={e => handleBoxChange(idx, e.target.value)}
                  onKeyDown={e => handleBoxKeyDown(idx, e)}
                  style={{
                    width: '100%',
                    height: '48px',
                    textAlign: 'center',
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-mono)',
                    borderRadius: '10px',
                    border: `2px solid ${digit ? AADHAAR_BLUE : '#D1D5DB'}`,
                    background: '#FFFFFF',
                    color: AADHAAR_BLUE
                  }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || secondsLeft <= 0}
            className="btn"
            style={{
              width: '100%',
              padding: '0.85rem',
              background: secondsLeft <= 0 ? '#9CA3AF' : AADHAAR_RED,
              color: '#FFFFFF',
              fontWeight: 700,
              borderRadius: '10px',
              opacity: loading ? 0.75 : 1
            }}
          >
            {loading ? 'Verifying Simulated OTP...' : 'Verify OTP'}
          </button>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              type="button"
              disabled={loading || secondsLeft > 0}
              onClick={handleResendOtp}
              className="btn btn-outline"
              style={{
                flex: 1,
                padding: '0.6rem',
                fontSize: '0.82rem',
                opacity: secondsLeft > 0 ? 0.55 : 1,
                cursor: secondsLeft > 0 ? 'not-allowed' : 'pointer'
              }}
            >
              <RefreshCw size={14} /> {secondsLeft > 0 ? `Resend OTP (${secondsLeft}s)` : 'Resend OTP'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('input');
                setError(null);
                setDemoOtp(null);
              }}
              className="btn btn-outline"
              style={{ flex: 1, padding: '0.6rem', fontSize: '0.82rem' }}
            >
              <ArrowLeft size={14} /> Edit Test Number
            </button>
          </div>
        </form>
      )}

      {step === 'verified' && (
        <div style={{ textAlign: 'center', padding: '1.25rem 0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ background: '#ECFDF5', color: '#16A34A', padding: '14px', borderRadius: '50%' }}>
            <ShieldCheck size={34} />
          </div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', color: AADHAAR_BLUE }}>
            Simulated Aadhaar Verification Complete
          </div>
          <div style={{ fontSize: '0.86rem', color: '#4B5563' }}>
            Masked ID: <strong style={{ fontFamily: 'var(--font-mono)' }}>{maskedAadhaar}</strong>
          </div>
        </div>
      )}
    </div>
  );
};
