import express from 'express';
import { 
    submitFeedback, 
    getFeedbackByTicket, 
    getAllFeedback, 
    getFeedbackStats 
} from '../controllers/FeedbackController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Submit feedback (Client)
router.post('/', protect, authorize('client'), submitFeedback);

// Get feedback for a ticket
router.get('/ticket/:ticketId', protect, getFeedbackByTicket);

// Get all feedback (Admin only)
router.get('/', protect, authorize('admin'), getAllFeedback);

// Get feedback statistics (Admin only)
router.get('/stats', protect, authorize('admin'), getFeedbackStats);

export default router;