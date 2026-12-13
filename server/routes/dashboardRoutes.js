import { Router } from 'express';
import { getDashboardOverview, getDashboardAnalytics } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/overview', getDashboardOverview);
router.get('/analytics', getDashboardAnalytics);

export default router;
