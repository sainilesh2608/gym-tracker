import express from 'express';
import {
  createCheckIn,
  getHistory,
  getUserStats,
  updateCheckIn,
} from '../controllers/checkinController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post('/', createCheckIn);
router.get('/history', getHistory);
router.put('/:id', updateCheckIn);

export default router;
