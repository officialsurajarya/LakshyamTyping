import { Router } from 'express';
import {
  getGames,
  getGameById,
  saveGameResult,
  getGameLeaderboard,
} from '../controllers/gameController.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';
import { gameResultValidator } from '../validators/typingValidators.js';

const router = Router();

router.get('/', optionalAuth, getGames);
router.get('/leaderboard', getGameLeaderboard);
router.get('/:id', optionalAuth, getGameById);
router.post('/results', protect, gameResultValidator, handleValidationErrors, saveGameResult);

export default router;
