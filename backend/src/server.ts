import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { apiRateLimiter } from './middleware/rateLimiter';
import { checkSupabaseHealth } from './config/supabase';
import { getEmailProviderStatus } from './services/otpService';

import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';
import verificationRoutes from './routes/verification';
import businessRoutes from './routes/businesses';
import investorRoutes from './routes/investors';
import resourceRoutes from './routes/resources';
import jobRoutes from './routes/jobs';
import matchingRoutes from './routes/matching';
import chatRoutes from './routes/chat';
import dealRoomRoutes from './routes/dealRooms';
import aiRoutes from './routes/ai';
import adminRoutes from './routes/admin';
import aadhaarRoutes from './routes/aadhaar';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Core Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(apiRateLimiter);

// Health Check
app.get('/api/health', async (req: Request, res: Response) => {
  const supabaseStatus = await checkSupabaseHealth();
  res.json({
    status: 'online',
    system: 'TieUP (Connect, Invest & Scale) Backend API',
    timestamp: new Date().toISOString(),
    compliance: 'DPDP Act 2023 & RBI KYC Compliant',
    supabase: supabaseStatus,
    email: getEmailProviderStatus()
  });
});

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/investors', investorRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/matches', matchingRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/deal-rooms', dealRoomRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/aadhaar', aadhaarRoutes);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Unhandled API Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 TieUP Node.js REST API Server running on port ${PORT}`);
  console.log(`🛡️ DPDP Act 2023 Privacy Rules Active`);
  console.log(`====================================================`);
});

export default app;
