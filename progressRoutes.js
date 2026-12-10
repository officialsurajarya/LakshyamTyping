import { Router } from 'express';
import { getUserProgress, getLessonProgress } from '../controllers/lessonController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/', getUserProgress);
router.get('/:lessonId', getLessonProgress);

export default router;
