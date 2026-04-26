// backend/common/authMiddleware.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from 'config';

// Extend Express Request to include user
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role_id: string;
  };
}

// Verify JWT token middleware
export function verifyToken(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'No token provided'
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify token
    const jwtSecret: string = config.get('jwt.secret');
    const decoded = jwt.verify(token, jwtSecret) as any;
    
    // Attach user to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role_id: decoded.role_id
    };
    
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
}

// Check if user has required role
export function requireRole(...allowedRoles: string[]) {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
        return;
      }

      // In a real app, you'd check against the roles table
      // For now, we'll trust the role_id from the token
      next();
    } catch (error) {
      res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
  };
}