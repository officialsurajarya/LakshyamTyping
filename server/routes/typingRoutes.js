import { Router } from 'express';
import {
  saveTypingResult,
  getTypingHistory,
  getTypingStatistics,
  getWeakKeys,
} from '../controllers/typingController.js';
import { protect } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import { typingResultValidator } from '../validators/typingValidators.js';

const router = Router();

router.use(protect);
router.post('/results', typingResultValidator, handleValidationErrors, saveTypingResult);
router.get('/history', getTypingHistory);
router.get('/statistics', getTypingStatistics);
router.get('/weak-keys', getWeakKeys);

export default router;
