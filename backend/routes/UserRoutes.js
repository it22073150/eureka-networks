import express from 'express';
import {
    loginUser,
    registerUser,
    getAllUsers,
    getUserById,
    getUsersByRole,
    updateUser,
    deleteUser,
    getCurrentUser,
    getUserStats,
    updateUserAvailability,
    searchUsers
} from '../controllers/UserController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected routes
router.get('/me', protect, getCurrentUser);
router.get('/search', protect, authorize('admin'), searchUsers);
router.get('/stats', protect, authorize('admin'), getUserStats);
router.get('/role/:role', protect, authorize('admin'), getUsersByRole);
router.get('/:id', protect, getUserById);
router.get('/', protect, authorize('admin'), getAllUsers);

router.put('/:id', protect, updateUser);
router.patch('/:id/availability', protect, updateUserAvailability);
router.delete('/:id', protect, authorize('admin'), deleteUser);

export default router;