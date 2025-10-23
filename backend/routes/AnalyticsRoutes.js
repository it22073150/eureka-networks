import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
    getAnalytics,
    getAgentPerformance,
    getCustomerSatisfaction
} from '../controllers/AnalyticsController.js';

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

// Analytics routes
router.get('/overview', getAnalytics);
router.get('/agent-performance', getAgentPerformance);
router.get('/customer-satisfaction', getCustomerSatisfaction);

export default router;