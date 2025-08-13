import { Router } from 'express';
import { authenticate, requireOrganization } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get conversations for an organization
router.get('/organization/:organizationId', requireOrganization, (req, res) => {
  res.json({ message: 'Get conversations - to be implemented' });
});

// Create conversation
router.post('/', requireOrganization, (req, res) => {
  res.json({ message: 'Create conversation - to be implemented' });
});

// Get specific conversation
router.get('/:conversationId', (req, res) => {
  res.json({ message: 'Get conversation - to be implemented' });
});

export { router as conversationRoutes };