import express from 'express';
import {
  signup,
  login,
  getProfile,
  updateRoutine,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', authenticate, getProfile);
router.put('/routine', authenticate, updateRoutine);

export default router;
