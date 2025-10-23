import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
    createTicket,
    getAllTickets,
    getTicketById,
    updateTicket,
    deleteTicket,
    assignTicket,
    autoAssignTicket,
    updateTicketStatus,
    addComment,
    getTicketStats,
    getAgentWorkload,
    checkAgentAvailability
} from '../controllers/TicketController.js';

const router = express.Router();

// Public routes (protected by authentication)
router.post('/', protect, createTicket);
router.get('/', protect, getAllTickets);
router.get('/stats', protect, authorize('admin'), getTicketStats);
router.get('/agent-workload', protect, authorize('admin'), getAgentWorkload);

// Add new route for checking agent availability
router.post('/check-availability', protect, authorize('admin'), checkAgentAvailability);

// Ticket-specific routes
router.get('/:id', protect, getTicketById);
router.put('/:id', protect, updateTicket);
router.delete('/:id', protect, authorize('admin'), deleteTicket);

// Assignment routes (admin only)
router.post('/assign', protect, authorize('admin'), assignTicket);
router.post('/auto-assign', protect, authorize('admin'), autoAssignTicket);

// Status update (admin and agent)
router.patch('/:id/status', protect, authorize('admin', 'agent'), updateTicketStatus);

// Comments
router.post('/:id/comments', protect, addComment);

export default router;