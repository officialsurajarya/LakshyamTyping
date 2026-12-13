import { Router } from 'express';
import {
  getAdminDashboard,
  getAdminUsers,
  updateAdminUser,
  deleteAdminUser,
  getAdminAnalytics,
  adminLessons,
  adminExercises,
  adminGames,
  adminAchievements,
  adminChallenges,
  listAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  listAdminCertificates,
  issueAdminCertificate,
  deleteAdminCertificate,
  getAdminLeaderboard,
  resetUserLeaderboardStats,
  getSettings,
  updateSettings,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(protect, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.put('/users/:id', updateAdminUser);
router.delete('/users/:id', deleteAdminUser);
router.get('/analytics', getAdminAnalytics);

router.get('/lessons', adminLessons.list);
router.post('/lessons', adminLessons.create);
router.put('/lessons/:id', adminLessons.update);
router.delete('/lessons/:id', adminLessons.remove);

router.get('/exercises', adminExercises.list);
router.post('/exercises', adminExercises.create);
router.put('/exercises/:id', adminExercises.update);
router.delete('/exercises/:id', adminExercises.remove);

router.get('/games', adminGames.list);
router.post('/games', adminGames.create);
router.put('/games/:id', adminGames.update);
router.delete('/games/:id', adminGames.remove);

router.get('/achievements', adminAchievements.list);
router.post('/achievements', adminAchievements.create);
router.put('/achievements/:id', adminAchievements.update);
router.delete('/achievements/:id', adminAchievements.remove);

router.get('/challenges', adminChallenges.list);
router.post('/challenges', adminChallenges.create);
router.put('/challenges/:id', adminChallenges.update);
router.delete('/challenges/:id', adminChallenges.remove);

router.get('/announcements', listAnnouncements);
router.post('/announcements', createAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

router.get('/certificates', listAdminCertificates);
router.post('/certificates', issueAdminCertificate);
router.delete('/certificates/:id', deleteAdminCertificate);

router.get('/leaderboard', getAdminLeaderboard);
router.post('/leaderboard/:userId/reset', resetUserLeaderboardStats);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);

export default router;
