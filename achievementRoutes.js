import { Router } from 'express';
import { getAllAchievements, getMyAchievements } from '../controllers/achievementController.js';
import { optionalAuth, protect } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, getAllAchievements);
router.get('/my', protect, getMyAchievements);

export default router;
