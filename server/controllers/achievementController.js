import Achievement from '../models/Achievement.js';
import UserAchievement from '../models/UserAchievement.js';

export const getAllAchievements = async (req, res, next) => {
  try {
    const achievements = await Achievement.find({ isActive: true }).sort({ category: 1, threshold: 1 }).lean();
    let unlockedMap = new Map();

    if (req.user) {
      const unlocked = await UserAchievement.find({ userId: req.user._id }).lean();
      unlockedMap = new Map(unlocked.map((u) => [String(u.achievementId), u.unlockedAt]));
    }

    const enriched = achievements.map((a) => ({
      ...a,
      unlocked: unlockedMap.has(String(a._id)),
      unlockedAt: unlockedMap.get(String(a._id)) || null,
    }));

    res.json({ success: true, achievements: enriched });
  } catch (err) {
    next(err);
  }
};

export const getMyAchievements = async (req, res, next) => {
  try {
    const unlocked = await UserAchievement.find({ userId: req.user._id })
      .populate('achievementId')
      .sort({ unlockedAt: -1 })
      .lean();

    res.json({
      success: true,
      achievements: unlocked,
      unlockedThemes: req.user.unlockedThemes || ['light', 'dark'],
    });
  } catch (err) {
    next(err);
  }
};
