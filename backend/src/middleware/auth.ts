import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
export type Role = 'STUDENT' | 'PARENT' | 'CAMPUS_ADMIN' | 'SUPER_ADMIN';

export const Role = {
  STUDENT: 'STUDENT' as const,
  PARENT: 'PARENT' as const,
  CAMPUS_ADMIN: 'CAMPUS_ADMIN' as const,
  SUPER_ADMIN: 'SUPER_ADMIN' as const
};

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: Role;
    campus?: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'cms_store_secret_jwt_key_2026';

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access Token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = decoded as any;
    next();
  });
};

export const requireRole = (roles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Access denied. Requires one of roles: ${roles.join(', ')}` });
    }

    next();
  };
};
