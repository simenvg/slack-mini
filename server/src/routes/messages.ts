import { Router } from 'express';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get messages for a conversation
router.get('/conversation/:conversationId', (req, res) => {
  res.json({ message: 'Get messages - to be implemented' });
});

// Send message
router.post('/', (req, res) => {
  res.json({ message: 'Send message - to be implemented' });
});

// Update message
router.put('/:messageId', (req, res) => {
  res.json({ message: 'Update message - to be implemented' });
});

// Delete message
router.delete('/:messageId', (req, res) => {
  res.json({ message: 'Delete message - to be implemented' });
});

// Add reaction
router.post('/:messageId/reactions', (req, res) => {
  res.json({ message: 'Add reaction - to be implemented' });
});

export { router as messageRoutes };