import { createHash, randomInt, randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

const JWT_SECRET = process.env.JWT_SECRET || 'bci_super_secret_jwt_key_2026_production';
const RESEND_API_URL = 'https://api.resend.com/emails';

export interface OtpChallengeResult {
  otpToken: string;
  delivery: 'smtp_email' | 'resend_email' | 'demo_fallback';
  message: string;
  emailId?: string;
  devOtp?: string;
  warning?: string;
}

function hashOtp(target: string, otp: string): string {
  return createHash('sha256').update(`${target.toLowerCase()}:${otp}:${JWT_SECRET}`).digest('hex');
}

function signOtpToken(target: string, otp: string, purpose: 'login' | 'register', jti: string): string {
  return jwt.sign(
    {
      kind: 'otp_challenge',
      target,
      otpHash: hashOtp(target, otp),
      purpose,
      jti
    },
    JWT_SECRET,
    { expiresIn: '10m' }
  );
}

export function isSmtpConfigured(): boolean {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  return Boolean(user && pass);
}

export function isResendConfigured(): boolean {
  const key = process.env.RESEND_API_KEY || '';
  return Boolean(key && key.startsWith('re_') && !key.includes('your-resend'));
}

export function getEmailProviderStatus() {
  if (isSmtpConfigured()) {
    return {
      provider: 'smtp',
      host: (process.env.SMTP_HOST || 'smtp.gmail.com').trim(),
      user: process.env.SMTP_USER!.trim(),
      configured: true
    };
  }
  if (isResendConfigured()) {
    return {
      provider: 'resend',
      configured: true
    };
  }
  return {
    provider: 'demo_fallback',
    configured: false
  };
}

function createSmtpTransporter() {
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = String(process.env.SMTP_SECURE || 'true').toLowerCase() !== 'false';
  const user = process.env.SMTP_USER!.trim();
  const pass = process.env.SMTP_PASS!.replace(/\s+/g, '').trim();

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass }
  });
}

function buildOtpEmailContent(
  otp: string,
  magicAuthToken: string,
  purpose: 'login' | 'register',
  recipientName?: string
) {
  const greetingName = recipientName ? ` ${recipientName}` : '';
  const actionLabel = purpose === 'register' ? 'complete your registration' : 'sign in to your account';

  const subject = `${otp} is your TieUP India verification code`;
  const text = [
    `TieUP India Verification`,
    ``,
    `Hi${greetingName}, use the 6-digit verification code below to ${actionLabel}. This code expires in 10 minutes.`,
    ``,
    `Verification Code: ${otp}`,
    ``,
    `Or paste this one-time Auth Token on the Sign In page (expires in 15 minutes):`,
    magicAuthToken,
    ``,
    `If you did not request this code, you can safely ignore this email.`
  ].join('\n');

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #E5E7EB; border-radius: 12px; color: #1C1C2E;">
      <h2 style="color: #1A3C6E; margin: 0 0 8px 0;">TieUP India Verification</h2>
      <p style="font-size: 14px; color: #4B5563; line-height: 1.5;">
        Hi${greetingName}, use the 6-digit verification code below to ${actionLabel}. This code expires in 10 minutes.
      </p>
      <div style="background: #EBF1FA; border-radius: 10px; padding: 18px; text-align: center; margin: 20px 0;">
        <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #1A3C6E; font-family: monospace;">${otp}</span>
      </div>
      <p style="font-size: 12px; color: #6B7280; margin-bottom: 8px;">
        Or paste this one-time Auth Token on the Sign In page (expires in 15 minutes):
      </p>
      <div style="background: #F8F9FC; border: 1px solid #E5E7EB; border-radius: 8px; padding: 10px; font-family: monospace; font-size: 11px; word-break: break-all; color: #374151;">
        ${magicAuthToken}
      </div>
      <p style="font-size: 12px; color: #9CA3AF; margin-top: 20px;">
        If you did not request this code, you can safely ignore this email.
      </p>
    </div>
  `;

  return { subject, text, html };
}

export async function verifySmtpConnection(): Promise<{ ok: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    return { ok: false, error: 'SMTP_USER or SMTP_PASS is missing' };
  }
  try {
    const transporter = createSmtpTransporter();
    await transporter.verify();
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'SMTP verification failed' };
  }
}

export async function sendOtpChallenge(
  identifier: string,
  purpose: 'login' | 'register' = 'login',
  recipientName?: string
): Promise<OtpChallengeResult> {
  const target = identifier.trim();
  const normalizedTarget = target.toLowerCase();
  const isEmail = target.includes('@');

  const otp = String(randomInt(100000, 999999));
  const jti = randomUUID();
  const otpToken = signOtpToken(normalizedTarget, otp, purpose, jti);

  const magicAuthToken = jwt.sign(
    {
      kind: 'email_auth_token',
      email: normalizedTarget,
      purpose,
      jti
    },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  // Non-email (phone number): demo SMS fallback
  if (!isEmail) {
    return {
      otpToken: signOtpToken(normalizedTarget, '123456', purpose, jti),
      delivery: 'demo_fallback',
      message: 'SMS gateway is in demo mode. Use OTP 123456.',
      devOtp: '123456'
    };
  }

  const { subject, text, html } = buildOtpEmailContent(otp, magicAuthToken, purpose, recipientName);

  // 1. Primary: Send via SMTP (Gmail) to ANY email entered by the user
  if (isSmtpConfigured()) {
    const transporter = createSmtpTransporter();
    const fromAddr = (process.env.SMTP_FROM || `TieUP India <${process.env.SMTP_USER!.trim()}>`).trim();

    const info = await transporter.sendMail({
      from: fromAddr,
      to: target,
      subject,
      text,
      html
    });

    return {
      otpToken,
      delivery: 'smtp_email',
      emailId: info.messageId,
      message: `Verification OTP & auth token sent to ${target}. Check your inbox (and spam folder).`
    };
  }

  // 2. Secondary: Resend fallback if SMTP is not configured
  if (isResendConfigured()) {
    const apiKey = process.env.RESEND_API_KEY!.trim();
    const fromEmail = (process.env.RESEND_FROM_EMAIL || 'TieUP India <onboarding@resend.dev>').trim();

    const res = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [target],
        subject,
        html
      })
    });

    const data: any = await res.json().catch(() => ({}));
    if (res.ok) {
      return {
        otpToken,
        delivery: 'resend_email',
        emailId: data.id,
        message: `Verification OTP & auth token sent to ${target} via Resend.`
      };
    }

    throw new Error(String(data?.message || data?.error || `Resend returned ${res.status}`));
  }

  // 3. No email provider configured
  return {
    otpToken: signOtpToken(normalizedTarget, '123456', purpose, jti),
    delivery: 'demo_fallback',
    message: 'Email provider not configured. Use demo OTP 123456.',
    devOtp: '123456'
  };
}

export function verifyOtpChallenge(
  identifier: string,
  otp: string,
  otpToken?: string
): { valid: boolean; reason?: string } {
  const normalizedTarget = identifier.trim().toLowerCase();
  const cleanOtp = otp.trim();

  if (!cleanOtp) {
    return { valid: false, reason: 'OTP is required.' };
  }

  if (otpToken) {
    try {
      const decoded: any = jwt.verify(otpToken, JWT_SECRET);
      if (decoded.kind !== 'otp_challenge') {
        return { valid: false, reason: 'Invalid OTP challenge token.' };
      }
      if (decoded.target !== normalizedTarget) {
        return { valid: false, reason: 'OTP does not match this email or phone.' };
      }
      if (decoded.otpHash === hashOtp(normalizedTarget, cleanOtp)) {
        return { valid: true };
      }
      return { valid: false, reason: 'Incorrect OTP code. Please check your email and try again.' };
    } catch {
      return { valid: false, reason: 'OTP expired or invalid. Please request a new code.' };
    }
  }

  if (cleanOtp === '123456' && !normalizedTarget.includes('@')) {
    return { valid: true };
  }

  return { valid: false, reason: 'Invalid or missing OTP challenge. Please request a new OTP.' };
}
