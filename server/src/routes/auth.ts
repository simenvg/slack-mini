import { Router } from 'express';
import { body } from 'express-validator';
import passport from 'passport';
import { authController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

// Register
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('username').isLength({ min: 3, max: 20 }).matches(/^[a-zA-Z0-9_-]+$/),
    body('displayName').isLength({ min: 1, max: 50 }),
    body('password').isLength({ min: 8 }),
    validate,
  ],
  authController.register
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
    validate,
  ],
  authController.login
);

// GitHub OAuth
router.get('/github', (req, res, next) => {
  console.log('Starting GitHub OAuth flow...');
  passport.authenticate('github', { scope: ['user:email', 'read:user'] })(req, res, next);
});

// GitHub OAuth callback
router.get('/github/callback', (req, res, next) => {
  console.log('GitHub callback received...');
  passport.authenticate('github', { session: false }, (err: any, user: any, info: any) => {
    if (err) {
      console.error('GitHub OAuth error:', err);
      return res.status(500).json({ success: false, error: err.message, stack: err.stack });
    }
    if (!user) {
      console.error('GitHub OAuth failed, no user returned');
      return res.status(401).json({ success: false, error: 'Authentication failed' });
    }
    req.user = user;
    next();
  })(req, res, next);
}, authController.githubCallback);

// Get current user
router.get('/me', authenticate, authController.me);

// Refresh token
router.post('/refresh', authController.refresh);

export { router as authRoutes };