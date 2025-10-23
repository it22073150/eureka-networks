import express from 'express';
import { protect } from '../middleware/auth.js';
import { upload, handleMulterError } from '../middleware/upload.js';
import { uploadFiles } from '../controllers/UploadController.js';

const router = express.Router();

// Upload files (protected route)
router.post('/', protect, upload.array('files', 5), handleMulterError, uploadFiles);

export default router;