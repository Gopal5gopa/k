import { Router } from 'express';
import { 
  registerCustomer, 
  loginCustomer, 
  invalidateSession 
} from '../services/authService.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/authMiddleware.js';

export const authRouter = Router();

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

// POST /api/auth/register
authRouter.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone, address } = req.body;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    const { customer, sessionId, expiresAt } = await registerCustomer({
      email,
      password,
      name,
      phone,
      address,
      ip,
      userAgent
    });

    // Set HttpOnly, Secure, SameSite cookie
    res.cookie('session_id', sessionId, COOKIE_OPTIONS);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      customer,
      token: sessionId, // Returned for environments where cross-site cookies are blocked
      expiresAt: expiresAt.toISOString()
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      error: error.message || 'Registration failed'
    });
  }
});

// POST /api/auth/login
authRouter.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required.'
      });
    }

    const { customer, sessionId, expiresAt } = await loginCustomer({
      email,
      password,
      ip,
      userAgent
    });

    // Set HttpOnly, Secure, SameSite cookie
    res.cookie('session_id', sessionId, COOKIE_OPTIONS);

    return res.json({
      success: true,
      message: 'Signed in successfully',
      customer,
      token: sessionId,
      expiresAt: expiresAt.toISOString()
    });
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      error: error.message || 'Invalid credentials'
    });
  }
});

// POST /api/auth/logout
authRouter.post('/logout', (req: AuthenticatedRequest, res) => {
  let sessionId = req.cookies?.session_id;
  if (!sessionId && req.headers.authorization?.startsWith('Bearer ')) {
    sessionId = req.headers.authorization.slice(7).trim();
  }

  const ip = req.ip || req.socket.remoteAddress || 'unknown';

  if (sessionId) {
    invalidateSession(sessionId, ip);
  }

  // Clear HttpOnly cookie
  res.clearCookie('session_id', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/'
  });

  return res.json({
    success: true,
    message: 'Signed out successfully'
  });
});

// GET /api/auth/me (Returns authenticated customer profile from server session)
authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  return res.json({
    success: true,
    customer: req.customer
  });
});
