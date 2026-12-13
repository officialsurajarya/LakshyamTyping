import { Router } from 'express';
import {
  analyzePerformance,
  generateExercise,
  getRecommendations,
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.post('/analyze', analyzePerformance);
router.post('/generate-exercise', generateExercise);
router.get('/recommendations', getRecommendations);

export default router;
