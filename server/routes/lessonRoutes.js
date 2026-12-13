import { Router } from 'express';
import {
  getLessons,
  getLessonById,
  getLessonExercises,
  completeLesson,
} from '../controllers/lessonController.js';
import { optionalAuth, protect } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, getLessons);
router.get('/:id', optionalAuth, getLessonById);
router.get('/:id/exercises', optionalAuth, getLessonExercises);
router.post('/:id/complete', protect, completeLesson);

export default router;
