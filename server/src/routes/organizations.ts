import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, requireOrganization } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { organizationController } from '../controllers/organizationController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get user's organizations
router.get('/', organizationController.getUserOrganizations);

// Create organization
router.post(
  '/',
  [
    body('name').isLength({ min: 1, max: 100 }).trim(),
    body('slug').isLength({ min: 1, max: 50 }).matches(/^[a-zA-Z0-9_-]+$/),
    body('domain').optional().isLength({ min: 1, max: 100 }),
    body('logoUrl').optional().isURL(),
    validate,
  ],
  organizationController.createOrganization
);

// Get specific organization (requires membership)
router.get('/:organizationId', requireOrganization, organizationController.getOrganization);

export { router as organizationRoutes };