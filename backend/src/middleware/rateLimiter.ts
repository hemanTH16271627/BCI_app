import rateLimit from 'express-rate-limit';

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again after 15 minutes.'
  }
});

export const aiRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 30, // Limit AI assistant calls to 30 per 5 mins
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'AI assistant request quota exceeded. Please wait a few minutes.'
  }
});

export const aadhaarOtpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many Aadhaar demo OTP generation requests. Please wait before trying again.'
  }
});

export const aadhaarOtpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 35,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many Aadhaar demo OTP verification attempts. Please try again later.'
  }
});
