import { Router } from 'express';
import {
  getChallenges,
  getTodayChallenges,
  claimChallengeReward,
} from '../controllers/challengeController.js';
import { optionalAuth, protect } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, getChallenges);
router.get('/today', optionalAuth, getTodayChallenges);
router.post('/:id/complete', protect, claimChallengeReward);

export default router;
