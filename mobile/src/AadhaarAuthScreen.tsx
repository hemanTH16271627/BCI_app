import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';

const AADHAAR_BLUE = '#0F2D5E';
const AADHAAR_RED = '#C8102E';

interface AadhaarAuthScreenProps {
  apiBaseUrl: string;
  onAuthenticated: (authPayload: { token: string; user: any; verificationStatus?: any }) => void;
  onCancel: () => void;
}

const ROLES = [
  { id: 'entrepreneur', label: 'Entrepreneur' },
  { id: 'investor', label: 'Investor' },
  { id: 'resource_provider', label: 'Resource' },
  { id: 'job_seeker', label: 'Job Seeker' }
];

export const AadhaarAuthScreen: React.FC<AadhaarAuthScreenProps> = ({
  apiBaseUrl,
  onAuthenticated,
  onCancel
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'input' | 'otp' | 'verified'>('input');

  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [consent, setConsent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('entrepreneur');

  const [challengeId, setChallengeId] = useState('');
  const [maskedAadhaar, setMaskedAadhaar] = useState('');
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [otpBoxes, setOtpBoxes] = useState<string[]>(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [attemptsRemaining, setAttemptsRemaining] = useState(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const boxRefs = useRef<Array<any>>([]);

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft(s => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [step, secondsLeft]);

  const sendOtp = async (isResend = false) => {
    setError(null);
    setStatusMessage(null);

    if (!isResend) {
      if (!/^\d{12}$/.test(aadhaarDigits)) {
        setError('Please enter a valid 12-digit fictional test Aadhaar number.');
        return;
      }
      if (!consent) {
        setError('Please check the consent & authorization box first.');
        return;
      }
      if (mode === 'register' && (!name.trim() || !email.trim())) {
        setError('Full name and email address are required.');
        return;
      }
    }

    setLoading(true);
    try {
      const body = isResend
        ? { resendChallengeId: challengeId, consent: true, mode }
        : {
            aadhaarNumber: aadhaarDigits,
            consent: true,
            mode,
            ...(mode === 'register' ? { name: name.trim(), email: email.trim(), role } : {})
          };

      const res = await fetch(`${apiBaseUrl}/api/aadhaar/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      setChallengeId(data.challengeId);
      setMaskedAadhaar(data.maskedAadhaar);
      setDemoOtp(data.demoOtp || null);
      setSecondsLeft(data.expiresInSeconds || 60);
      setAttemptsRemaining(data.attemptsRemaining ?? 5);
      setOtpBoxes(['', '', '', '', '', '']);
      setAadhaarDigits('');
      setStep('otp');
    } catch (err: any) {
      setError(err?.message || 'Unable to connect to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleBoxChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const next = [...otpBoxes];
      next[idx] = '';
      setOtpBoxes(next);
      return;
    }
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setOtpBoxes(next);
      boxRefs.current[Math.min(5, chars.length - 1)]?.focus();
      setError(null);
      return;
    }
    const next = [...otpBoxes];
    next[idx] = clean[0];
    setOtpBoxes(next);
    setError(null);
    if (idx < 5) boxRefs.current[idx + 1]?.focus();
  };

  const verifyOtp = async () => {
    setError(null);
    if (secondsLeft <= 0) {
      setError('OTP expired after 60 seconds. Tap Resend OTP to generate a new code.');
      return;
    }
    const otp = otpBoxes.join('');
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter all 6 numeric digits of the OTP.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/aadhaar/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (typeof data.attemptsRemaining === 'number') {
          setAttemptsRemaining(data.attemptsRemaining);
        }
        throw new Error(data.error || 'OTP verification failed.');
      }

      setStep('verified');
      setStatusMessage(`Verified (${data.verificationStatus?.maskedAadhaar || maskedAadhaar}). Opening Dashboard...`);
      setTimeout(() => {
        onAuthenticated({
          token: data.token,
          user: data.user,
          verificationStatus: data.verificationStatus
        });
      }, 700);
    } catch (err: any) {
      setError(err?.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Simulated Aadhaar OTP</Text>
            <Text style={styles.subtitle}>Mobile Authentication • TieUP India</Text>
          </View>
          <Pressable onPress={onCancel} style={styles.closePill}>
            <Text style={styles.closePillText}>WebView</Text>
          </Pressable>
        </View>

        {/* Mode Switcher */}
        <View style={styles.modeRow}>
          <Pressable
            onPress={() => {
              setMode('login');
              setStep('input');
              setError(null);
            }}
            style={[styles.modeBtn, mode === 'login' && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, mode === 'login' && styles.modeTextActive]}>Login</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMode('register');
              setStep('input');
              setError(null);
            }}
            style={[styles.modeBtn, mode === 'register' && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, mode === 'register' && styles.modeTextActive]}>Register</Text>
          </Pressable>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressRow}>
          <Text style={[styles.progressStep, step === 'input' && styles.progressActive]}>1. 12-Digit ID</Text>
          <Text style={[styles.progressStep, step === 'otp' && styles.progressActive]}>2. 6-Digit OTP</Text>
          <Text style={[styles.progressStep, step === 'verified' && styles.progressActive]}>3. Verified</Text>
        </View>

        {/* Mandatory Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>
            Demo Aadhaar Authentication – This is a simulated identity verification system. It is not connected to UIDAI and does not perform official Aadhaar authentication.
          </Text>
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {statusMessage && (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{statusMessage}</Text>
          </View>
        )}

        {step === 'input' && (
          <View style={styles.form}>
            {mode === 'register' && (
              <>
                <Text style={styles.label}>Select Role</Text>
                <View style={styles.roleWrap}>
                  {ROLES.map(r => (
                    <Pressable
                      key={r.id}
                      onPress={() => setRole(r.id)}
                      style={[styles.roleChip, role === r.id && styles.roleChipActive]}
                    >
                      <Text style={[styles.roleChipText, role === r.id && styles.roleChipTextActive]}>
                        {r.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.label}>Full Legal Name *</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. HEMANTH PANUGANTI"
                  style={styles.input}
                />

                <Text style={styles.label}>Email Address *</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="name@example.com"
                  style={styles.input}
                />
              </>
            )}

            <View style={styles.labelRow}>
              <Text style={styles.label}>12-Digit Test Aadhaar *</Text>
              <Text style={styles.digitCount}>{aadhaarDigits.length}/12 digits</Text>
            </View>
            <TextInput
              value={aadhaarDigits}
              onChangeText={t => setAadhaarDigits(t.replace(/\D/g, '').slice(0, 12))}
              keyboardType="number-pad"
              maxLength={12}
              placeholder="123456789012"
              style={[styles.input, styles.aadhaarInput]}
            />

            <Pressable
              onPress={() => {
                setAadhaarDigits(mode === 'login' ? '123456789012' : '999988887777');
                setError(null);
              }}
              style={styles.demoFillBtn}
            >
              <Text style={styles.demoFillText}>
                Fill fictional test ID: {mode === 'login' ? '123456789012' : '999988887777'}
              </Text>
            </Pressable>

            <Pressable onPress={() => setConsent(c => !c)} style={styles.consentRow}>
              <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
                {consent && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.consentText}>
                I consent to simulated Aadhaar demo verification (no raw Aadhaar stored, not connected to UIDAI).
              </Text>
            </Pressable>

            <Pressable onPress={() => sendOtp(false)} disabled={loading} style={styles.primaryBtn}>
              {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryBtnText}>Send OTP</Text>}
            </Pressable>
          </View>
        )}

        {step === 'otp' && (
          <View style={styles.form}>
            <View style={styles.metaBar}>
              <Text style={styles.metaText}>Masked ID: {maskedAadhaar}</Text>
              <Text style={[styles.timerText, secondsLeft <= 0 && { color: AADHAAR_RED }]}>
                {secondsLeft > 0 ? `00:${String(secondsLeft).padStart(2, '0')}` : 'Expired'}
              </Text>
            </View>

            {demoOtp && (
              <View style={styles.demoOtpBox}>
                <Text style={styles.demoOtpLabel}>DEVELOPER / DEMO OTP (NO SMS SENT)</Text>
                <View style={styles.demoOtpRow}>
                  <Text style={styles.demoOtpCode}>{demoOtp}</Text>
                  <Pressable onPress={() => setOtpBoxes(demoOtp.split(''))} style={styles.autoFillBtn}>
                    <Text style={styles.autoFillText}>Auto-fill</Text>
                  </Pressable>
                </View>
              </View>
            )}

            <View style={styles.labelRow}>
              <Text style={styles.label}>Enter 6-Digit OTP</Text>
              <Text style={styles.digitCount}>Attempts left: {attemptsRemaining}</Text>
            </View>

            <View style={styles.otpRow}>
              {otpBoxes.map((digit, idx) => (
                <TextInput
                  key={idx}
                  ref={el => {
                    boxRefs.current[idx] = el;
                  }}
                  value={digit}
                  onChangeText={t => handleBoxChange(idx, t)}
                  onKeyPress={({ nativeEvent }) => {
                    if (nativeEvent.key === 'Backspace' && !otpBoxes[idx] && idx > 0) {
                      boxRefs.current[idx - 1]?.focus();
                    }
                  }}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
                />
              ))}
            </View>

            <Pressable
              onPress={verifyOtp}
              disabled={loading || secondsLeft <= 0}
              style={[styles.verifyBtn, secondsLeft <= 0 && { backgroundColor: '#9CA3AF' }]}
            >
              {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryBtnText}>Verify OTP</Text>}
            </Pressable>

            <View style={styles.actionRow}>
              <Pressable
                onPress={() => sendOtp(true)}
                disabled={loading || secondsLeft > 0}
                style={[styles.secondaryBtn, secondsLeft > 0 && { opacity: 0.5 }]}
              >
                <Text style={styles.secondaryBtnText}>
                  {secondsLeft > 0 ? `Resend (${secondsLeft}s)` : 'Resend OTP'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setStep('input');
                  setError(null);
                  setDemoOtp(null);
                }}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Edit Number</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F8F9FC' },
  container: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: AADHAAR_RED,
    paddingBottom: 10
  },
  title: { fontSize: 18, fontWeight: '800', color: AADHAAR_BLUE },
  subtitle: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  closePill: { backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  closePillText: { fontSize: 12, fontWeight: '700', color: AADHAAR_BLUE },
  modeRow: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 10, padding: 4, gap: 6 },
  modeBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#FFFFFF' },
  modeText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  modeTextActive: { color: AADHAAR_BLUE, fontWeight: '800' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  progressStep: { flex: 1, fontSize: 11, textAlign: 'center', paddingVertical: 6, borderRadius: 6, backgroundColor: '#F3F4F6', color: '#6B7280', fontWeight: '600' },
  progressActive: { backgroundColor: '#EFF6FF', color: AADHAAR_BLUE, fontWeight: '800' },
  disclaimerBox: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 10, padding: 10 },
  disclaimerText: { fontSize: 11.5, color: '#991B1B', lineHeight: 16 },
  errorBox: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FCA5A5', borderRadius: 10, padding: 10 },
  errorText: { fontSize: 12.5, color: '#B91C1C', fontWeight: '600' },
  successBox: { backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#86EFAC', borderRadius: 10, padding: 10 },
  successText: { fontSize: 12.5, color: '#166534', fontWeight: '700' },
  form: { gap: 10 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 13, fontWeight: '700', color: AADHAAR_BLUE },
  digitCount: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  input: {
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#FFFFFF',
    color: '#1C1C2E'
  },
  aadhaarInput: { fontSize: 18, fontWeight: '700', letterSpacing: 2, borderColor: AADHAAR_BLUE },
  roleWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  roleChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB', backgroundColor: '#FFFFFF' },
  roleChipActive: { borderColor: AADHAAR_BLUE, backgroundColor: '#EFF6FF' },
  roleChipText: { fontSize: 12, color: '#4B5563', fontWeight: '600' },
  roleChipTextActive: { color: AADHAAR_BLUE, fontWeight: '800' },
  demoFillBtn: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: '#EFF6FF' },
  demoFillText: { fontSize: 12, fontWeight: '600', color: AADHAAR_BLUE },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: AADHAAR_BLUE, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkboxChecked: { backgroundColor: AADHAAR_BLUE },
  checkmark: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  consentText: { flex: 1, fontSize: 12, color: '#374151', lineHeight: 17 },
  primaryBtn: { backgroundColor: AADHAAR_BLUE, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  verifyBtn: { backgroundColor: AADHAAR_RED, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  metaBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#EFF6FF', padding: 10, borderRadius: 10 },
  metaText: { fontSize: 13, fontWeight: '700', color: AADHAAR_BLUE },
  timerText: { fontSize: 13, fontWeight: '800', color: AADHAAR_BLUE },
  demoOtpBox: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#F59E0B', borderRadius: 10, padding: 10, gap: 6 },
  demoOtpLabel: { fontSize: 11, fontWeight: '800', color: '#B45309' },
  demoOtpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  demoOtpCode: { fontSize: 22, fontWeight: '800', letterSpacing: 4, color: AADHAAR_BLUE },
  autoFillBtn: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F59E0B', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  autoFillText: { fontSize: 12, fontWeight: '700', color: '#92400E' },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  otpBox: {
    flex: 1,
    height: 48,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
    color: AADHAAR_BLUE,
    backgroundColor: '#FFFFFF'
  },
  otpBoxFilled: { borderColor: AADHAAR_BLUE },
  actionRow: { flexDirection: 'row', gap: 8 },
  secondaryBtn: { flex: 1, borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, paddingVertical: 10, alignItems: 'center', backgroundColor: '#FFFFFF' },
  secondaryBtnText: { fontSize: 13, fontWeight: '700', color: '#374151' }
});
