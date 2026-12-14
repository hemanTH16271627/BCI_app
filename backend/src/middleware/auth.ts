import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'bci_super_secret_jwt_key_2026_production';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
    email: string;
  };
}

export const authenticateJWT = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded: any) => {
      if (err) {
        return res.status(403).json({ success: false, error: 'Forbidden: Invalid or expired token' });
      }
      req.user = decoded;
      next();
    });
  } else {
    // Demo fallback mode for quick manual API testing if bearer token is omitted
    const demoRole = (req.headers['x-demo-role'] as string) || 'entrepreneur';
    const demoUserId = (req.headers['x-demo-user-id'] as string) || '00000000-0000-0000-0000-000000000001';
    req.user = {
      id: demoUserId,
      role: demoRole,
      email: `${demoRole}@agritech.in`
    };
    next();
  }
};

export const requireRoles = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    if (req.user.role === 'admin' || allowedRoles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).json({
      success: false,
      error: `Access Denied: Role '${req.user.role}' is not authorized to access this resource`
    });
  };
};
