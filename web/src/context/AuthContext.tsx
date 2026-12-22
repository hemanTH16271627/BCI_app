import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, User, Profile, TrustScore } from '../types';
import { fetchApi } from '../api/client';

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  role: UserRole;
  otp?: string;
  otpToken?: string;
}

export interface SendOtpResponse {
  success: boolean;
  otpToken: string;
  delivery: 'smtp_email' | 'resend_email' | 'demo_fallback';
  message: string;
  devOtp?: string;
  warning?: string;
}

export interface AadhaarVerificationStatus {
  verified: boolean;
  status: 'verified' | 'unverified';
  maskedAadhaar?: string | null;
  verifiedAt?: string | null;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  trustScore: TrustScore | null;
  aadhaarStatus: AadhaarVerificationStatus | null;
  role: UserRole;
  isAuthenticated: boolean;
  setRole: (r: UserRole) => void;
  sendOtp: (identifier: string, purpose: 'login' | 'register', name?: string) => Promise<SendOtpResponse>;
  login: (identifier: string, otp?: string, otpToken?: string) => Promise<void>;
  loginWithToken: (token: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  completeSessionAuth: (data: any) => void;
  refreshAadhaarStatus: (uId?: string) => Promise<void>;
  logout: () => void;
}

const DEFAULT_USER: User = {
  id: '00000000-0000-0000-0000-000000000001',
  role: 'entrepreneur',
  email: 'manthupanuganti@gmail.com'
};

const DEFAULT_PROFILE: Profile = {
  user_id: '00000000-0000-0000-0000-000000000001',
  name: 'HEMANTH PANUGANTI',
  photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
  location: 'Bengaluru, Karnataka',
  bio: 'Founder at KrishiVeda AI. Building IoT-driven precision irrigation for Indian farmers.'
};

const DEFAULT_TRUST: TrustScore = {
  score: 78,
  tier: 'Trusted'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isLoggedOutOnLoad = localStorage.getItem('tieup_logged_out') === 'true';

  const [user, setUser] = useState<User | null>(isLoggedOutOnLoad ? null : DEFAULT_USER);
  const [profile, setProfile] = useState<Profile | null>(isLoggedOutOnLoad ? null : DEFAULT_PROFILE);
  const [trustScore, setTrustScore] = useState<TrustScore | null>(isLoggedOutOnLoad ? null : DEFAULT_TRUST);
  const [aadhaarStatus, setAadhaarStatus] = useState<AadhaarVerificationStatus | null>(
    isLoggedOutOnLoad ? null : { verified: true, status: 'verified', maskedAadhaar: 'XXXX-XXXX-9012' }
  );
  const [role, setRoleState] = useState<UserRole>(
    (localStorage.getItem('tieup_role') as UserRole) || 'entrepreneur'
  );

  const refreshAadhaarStatus = async (uId?: string) => {
    const targetId = uId || localStorage.getItem('tieup_user_id') || user?.id;
    if (!targetId) return;
    try {
      const data = await fetchApi(`/aadhaar/verification-status?userId=${encodeURIComponent(targetId)}`);
      if (data.success) {
        setAadhaarStatus({
          verified: Boolean(data.verified),
          status: data.verified ? 'verified' : 'unverified',
          maskedAadhaar: data.maskedAadhaar || null,
          verifiedAt: data.verifiedAt || null
        });
      }
    } catch {
      // Keep current status
    }
  };

  const persistSession = (data: any) => {
    if (!data?.success || !data?.user) return;
    localStorage.removeItem('tieup_logged_out');
    if (data.token) localStorage.setItem('tieup_token', data.token);
    localStorage.setItem('tieup_role', data.user.role);
    localStorage.setItem('tieup_user_id', data.user.id);
    setUser(data.user);
    setProfile(data.profile);
    setTrustScore(data.trustScore || { score: 25, tier: 'Basic' });
    setRoleState(data.user.role);

    if (data.verificationStatus) {
      setAadhaarStatus({
        verified: Boolean(data.verificationStatus.verified),
        status: data.verificationStatus.verified ? 'verified' : 'unverified',
        maskedAadhaar: data.verificationStatus.maskedAadhaar || null,
        verifiedAt: data.verificationStatus.verifiedAt || null
      });
    } else if (data.profile?.role_data) {
      const rd = data.profile.role_data;
      setAadhaarStatus({
        verified: Boolean(rd.aadhaar_demo_verified),
        status: rd.aadhaar_demo_verified ? 'verified' : 'unverified',
        maskedAadhaar: rd.aadhaar_demo_masked || null,
        verifiedAt: rd.aadhaar_demo_verified_at || null
      });
    }
  };

  const fetchProfile = async (uId: string) => {
    try {
      const data = await fetchApi(`/profile/${uId}`);
      if (data.success) {
        if (data.user) setUser(data.user);
        setProfile(data.profile);
        setTrustScore(data.trustScore);
        if (data.user?.role) setRoleState(data.user.role);
        const rd = data.profile?.role_data || {};
        setAadhaarStatus({
          verified: Boolean(rd.aadhaar_demo_verified),
          status: rd.aadhaar_demo_verified ? 'verified' : 'unverified',
          maskedAadhaar: rd.aadhaar_demo_masked || null,
          verifiedAt: rd.aadhaar_demo_verified_at || null
        });
      }
    } catch {
      // Keep current state if profile fetch fails
    }
  };

  useEffect(() => {
    if (isLoggedOutOnLoad) return;
    const savedUserId = localStorage.getItem('tieup_user_id') || DEFAULT_USER.id;
    fetchProfile(savedUserId);
  }, [isLoggedOutOnLoad]);

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem('tieup_role', newRole);
    localStorage.removeItem('tieup_logged_out');

    const roleIdMap: Record<UserRole, string> = {
      entrepreneur: '00000000-0000-0000-0000-000000000001',
      investor: '00000000-0000-0000-0000-000000000002',
      resource_provider: '00000000-0000-0000-0000-000000000003',
      job_seeker: '00000000-0000-0000-0000-000000000004',
      admin: '00000000-0000-0000-0000-000000000005'
    };

    const targetId = roleIdMap[newRole];
    localStorage.setItem('tieup_user_id', targetId);

    setUser({ id: targetId, role: newRole, email: `${newRole}@tieup.in` });
    fetchProfile(targetId);
  };

  const sendOtp = async (
    identifier: string,
    purpose: 'login' | 'register',
    name?: string
  ): Promise<SendOtpResponse> => {
    return fetchApi<SendOtpResponse>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ identifier, purpose, name })
    });
  };

  const login = async (identifier: string, otp?: string, otpToken?: string) => {
    if (otp !== undefined) {
      await fetchApi('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ identifier, otp, otpToken })
      });
    }

    const data = await fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, email: identifier })
    });
    persistSession(data);
  };

  const loginWithToken = async (token: string) => {
    const data = await fetchApi('/auth/token-login', {
      method: 'POST',
      body: JSON.stringify({ token })
    });
    persistSession(data);
  };

  const register = async ({ name, email, phone, location, role: r, otp, otpToken }: RegisterPayload) => {
    if (otp !== undefined) {
      await fetchApi('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ identifier: email, otp, otpToken })
      });
    }

    const data = await fetchApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, location, role: r })
    });
    persistSession(data);
  };

  const logout = () => {
    localStorage.removeItem('tieup_token');
    localStorage.removeItem('tieup_user_id');
    localStorage.setItem('tieup_logged_out', 'true');
    setUser(null);
    setProfile(null);
    setTrustScore(null);
    setAadhaarStatus(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        trustScore,
        aadhaarStatus,
        role,
        isAuthenticated: !!user,
        setRole,
        sendOtp,
        login,
        loginWithToken,
        register,
        completeSessionAuth: persistSession,
        refreshAadhaarStatus,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
