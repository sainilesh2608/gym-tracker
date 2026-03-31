import express from 'express';
import { getUserStats } from '../controllers/checkinController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, getUserStats);

export default router;
