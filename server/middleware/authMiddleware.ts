import { Request, Response, NextFunction } from 'express';
import { validateSession, CustomerWithAddress } from '../services/authService.js';

export interface AuthenticatedRequest extends Request {
  customer?: CustomerWithAddress;
  sessionId?: string;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  // 1. Try to read from HttpOnly cookie
  let sessionId = req.cookies?.session_id;

  // 2. Fallback to Authorization: Bearer <sessionId> header
  if (!sessionId && req.headers.authorization?.startsWith('Bearer ')) {
    sessionId = req.headers.authorization.slice(7).trim();
  }

  if (!sessionId) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to access your customer data.',
      code: 'UNAUTHENTICATED'
    });
  }

  const result = validateSession(sessionId);
  if (!result) {
    // Clear invalid or expired cookie
    res.clearCookie('session_id', {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/'
    });

    return res.status(401).json({
      error: 'Session expired or invalid. Please sign in again.',
      code: 'SESSION_EXPIRED'
    });
  }

  req.customer = result.customer;
  req.sessionId = result.session.session_id;
  next();
}

/**
 * Optional authentication middleware - attaches customer if valid session exists
 */
export function optionalAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  let sessionId = req.cookies?.session_id;
  if (!sessionId && req.headers.authorization?.startsWith('Bearer ')) {
    sessionId = req.headers.authorization.slice(7).trim();
  }

  if (sessionId) {
    const result = validateSession(sessionId);
    if (result) {
      req.customer = result.customer;
      req.sessionId = result.session.session_id;
    }
  }

  next();
}
