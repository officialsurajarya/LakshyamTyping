import { Router } from 'express';
import {
  getLeaderboard,
  getWeeklyLeaderboard,
  getMonthlyLeaderboard,
} from '../controllers/leaderboardController.js';

const router = Router();

router.get('/', getLeaderboard);
router.get('/weekly', getWeeklyLeaderboard);
router.get('/monthly', getMonthlyLeaderboard);

export default router;
