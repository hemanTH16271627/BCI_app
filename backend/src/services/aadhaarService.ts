import { createHash, randomInt, randomUUID, timingSafeEqual } from 'crypto';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

export const AADHAAR_DISCLAIMER =
  'Demo Aadhaar Authentication – This is a simulated identity verification system. It is not connected to UIDAI and does not perform official Aadhaar authentication.';

const OTP_TTL_MS = Math.max(10, Number(process.env.AADHAAR_OTP_TTL_SECONDS || 60)) * 1000;
const RESEND_COOLDOWN_MS = OTP_TTL_MS;
const MAX_VERIFY_ATTEMPTS = 5;
const MAX_SEND_PER_WINDOW = 5;
const SEND_WINDOW_MS = 15 * 60 * 1000;

function getSalt(): string {
  return process.env.AADHAAR_HASH_SALT || process.env.JWT_SECRET || 'tieup_demo_aadhaar_salt_2026';
}

export function isDemoMode(): boolean {
  return process.env.AADHAAR_DEMO_MODE !== 'false';
}

export function normalizeAadhaarInput(raw: string): string {
  return String(raw || '').replace(/[\s-]/g, '').trim();
}

export function validateAadhaarDigits(digits: string): { valid: boolean; error?: string } {
  if (!/^\d{12}$/.test(digits)) {
    return { valid: false, error: 'Aadhaar number must contain exactly 12 numeric digits.' };
  }
  return { valid: true };
}

export function maskAadhaar(digits: string): string {
  const last4 = digits.slice(-4);
  return `XXXX-XXXX-${last4}`;
}

export function hashAadhaarReference(digits: string): string {
  return createHash('sha256').update(`aadhaar_ref:${digits}:${getSalt()}`).digest('hex');
}

function hashOtp(challengeId: string, otp: string): string {
  return createHash('sha256').update(`aadhaar_otp:${challengeId}:${otp}:${getSalt()}`).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export interface PendingAadhaarChallenge {
  challengeId: string;
  aadhaarHash: string;
  maskedAadhaar: string;
  otpHash: string;
  mode: 'login' | 'register';
  registrationData?: {
    name: string;
    email: string;
    role: string;
    phone?: string;
    location?: string;
  };
  userId?: string;
  createdAt: number;
  expiresAt: number;
  attemptsLeft: number;
}

interface SendRateState {
  count: number;
  windowStart: number;
  lastSentAt: number;
  lastChallengeId: string;
}

const challenges = new Map<string, PendingAadhaarChallenge>();
const sendTracker = new Map<string, SendRateState>();

function pruneExpiredChallenges(now = Date.now()) {
  for (const [id, ch] of challenges.entries()) {
    if (now > ch.expiresAt + 5 * 60_000) {
      challenges.delete(id);
    }
  }
}

export function getChallengeMetaForResend(challengeId: string): PendingAadhaarChallenge | undefined {
  return challenges.get(challengeId);
}

export function createAadhaarOtpChallenge(params: {
  aadhaarHash: string;
  maskedAadhaar: string;
  mode: 'login' | 'register';
  userId?: string;
  registrationData?: PendingAadhaarChallenge['registrationData'];
  ttlMsOverride?: number;
}): {
  ok: true;
  challengeId: string;
  maskedAadhaar: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
  attemptsRemaining: number;
  demoOtp?: string;
} | {
  ok: false;
  status: number;
  error: string;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  pruneExpiredChallenges(now);

  const tracker = sendTracker.get(params.aadhaarHash);
  if (tracker) {
    if (now - tracker.windowStart > SEND_WINDOW_MS) {
      sendTracker.delete(params.aadhaarHash);
    } else {
      const elapsedSinceLast = now - tracker.lastSentAt;
      if (elapsedSinceLast < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsedSinceLast) / 1000);
        return {
          ok: false,
          status: 429,
          error: `Please wait ${waitSec}s before requesting a new simulated OTP.`,
          retryAfterSeconds: waitSec
        };
      }
      if (tracker.count >= MAX_SEND_PER_WINDOW) {
        return {
          ok: false,
          status: 429,
          error: 'Maximum OTP generation limit reached for this test number. Try again in 15 minutes.'
        };
      }
      // Invalidate any previous pending challenge for this Aadhaar hash
      challenges.delete(tracker.lastChallengeId);
    }
  }

  const ttlMs = params.ttlMsOverride && params.ttlMsOverride > 0 ? params.ttlMsOverride : OTP_TTL_MS;
  const challengeId = randomUUID();
  const otp = String(randomInt(100000, 999999));
  const otpHash = hashOtp(challengeId, otp);

  challenges.set(challengeId, {
    challengeId,
    aadhaarHash: params.aadhaarHash,
    maskedAadhaar: params.maskedAadhaar,
    otpHash,
    mode: params.mode,
    userId: params.userId,
    registrationData: params.registrationData,
    createdAt: now,
    expiresAt: now + ttlMs,
    attemptsLeft: MAX_VERIFY_ATTEMPTS
  });

  const existingTracker = sendTracker.get(params.aadhaarHash);
  sendTracker.set(params.aadhaarHash, {
    count: existingTracker ? existingTracker.count + 1 : 1,
    windowStart: existingTracker ? existingTracker.windowStart : now,
    lastSentAt: now,
    lastChallengeId: challengeId
  });

  const ttlSeconds = Math.ceil(ttlMs / 1000);
  return {
    ok: true,
    challengeId,
    maskedAadhaar: params.maskedAadhaar,
    expiresInSeconds: ttlSeconds,
    resendAfterSeconds: Math.ceil(RESEND_COOLDOWN_MS / 1000),
    attemptsRemaining: MAX_VERIFY_ATTEMPTS,
    demoOtp: isDemoMode() ? otp : undefined
  };
}

export function verifyAadhaarOtpChallenge(
  challengeId: string,
  rawOtp: string
): {
  ok: true;
  challenge: PendingAadhaarChallenge;
} | {
  ok: false;
  status: number;
  code: 'NOT_FOUND' | 'EXPIRED' | 'ATTEMPTS_EXCEEDED' | 'INVALID_OTP';
  error: string;
  attemptsRemaining?: number;
} {
  const challenge = challenges.get(challengeId);
  if (!challenge) {
    return {
      ok: false,
      status: 400,
      code: 'NOT_FOUND',
      error: 'OTP session not found or already used. Please request a new OTP.'
    };
  }

  const now = Date.now();
  if (now > challenge.expiresAt) {
    // Delete expired OTP hash immediately
    challenges.delete(challengeId);
    return {
      ok: false,
      status: 400,
      code: 'EXPIRED',
      error: 'OTP has expired after 60 seconds. Please click Resend OTP to generate a new code.'
    };
  }

  const cleanOtp = String(rawOtp || '').trim();
  if (!/^\d{6}$/.test(cleanOtp)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_OTP',
      error: 'Please enter a valid 6-digit numeric OTP.',
      attemptsRemaining: challenge.attemptsLeft
    };
  }

  const candidateHash = hashOtp(challengeId, cleanOtp);
  if (!safeEqualHex(challenge.otpHash, candidateHash)) {
    challenge.attemptsLeft -= 1;
    if (challenge.attemptsLeft <= 0) {
      challenges.delete(challengeId);
      return {
        ok: false,
        status: 400,
        code: 'ATTEMPTS_EXCEEDED',
        error: 'Maximum OTP verification attempts exceeded. Please request a new OTP.',
        attemptsRemaining: 0
      };
    }
    return {
      ok: false,
      status: 400,
      code: 'INVALID_OTP',
      error: `Incorrect OTP. ${challenge.attemptsLeft} attempt${challenge.attemptsLeft === 1 ? '' : 's'} remaining.`,
      attemptsRemaining: challenge.attemptsLeft
    };
  }

  // Delete OTP challenge immediately after successful verification (single-use)
  challenges.delete(challengeId);
  // Clear cooldown on successful completion
  sendTracker.delete(challenge.aadhaarHash);

  return { ok: true, challenge };
}

export function resetAadhaarRateLimitsForTest(aadhaarHash?: string) {
  if (aadhaarHash) {
    sendTracker.delete(aadhaarHash);
  } else {
    sendTracker.clear();
  }
}
