import User from '../models/User.js';
import Notification from '../models/Notification.js';
import UserAchievement from '../models/UserAchievement.js';
import UserProgress from '../models/UserProgress.js';

export const getProfile = async (req, res, next) => {
  try {
    const [achievements, progress] = await Promise.all([
      UserAchievement.find({ userId: req.user._id }).populate('achievementId').sort({ unlockedAt: -1 }).lean(),
      UserProgress.find({ userId: req.user._id }).populate('lessonId', 'title levelNumber language slug').sort({ updatedAt: -1 }).lean(),
    ]);

    res.json({
      success: true,
      user: req.user.toSafeObject(),
      achievements,
      lessonHistory: progress,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { displayName, bio, avatarColor, preferences } = req.body;
    const user = await User.findById(req.user._id);

    if (displayName) user.displayName = displayName.trim();
    if (typeof bio === 'string') user.bio = bio.trim().slice(0, 250);
    if (avatarColor) user.avatarColor = avatarColor;

    if (preferences && typeof preferences === 'object') {
      const allowedThemes = user.unlockedThemes || ['light', 'dark'];
      if (preferences.theme && allowedThemes.includes(preferences.theme)) {
        user.preferences.theme = preferences.theme;
      }
      if (['en', 'hi'].includes(preferences.preferredLanguage)) {
        user.preferences.preferredLanguage = preferences.preferredLanguage;
      }
      if (['en', 'hi'].includes(preferences.typingLanguage)) {
        user.preferences.typingLanguage = preferences.typingLanguage;
      }
      if (['qwerty', 'inscript', 'phonetic'].includes(preferences.keyboardLayout)) {
        user.preferences.keyboardLayout = preferences.keyboardLayout;
      }
      if (typeof preferences.soundEnabled === 'boolean') {
        user.preferences.soundEnabled = preferences.soundEnabled;
      }
      if (typeof preferences.notificationsEnabled === 'boolean') {
        user.preferences.notificationsEnabled = preferences.notificationsEnabled;
      }
      if (typeof preferences.showKeyboard === 'boolean') {
        user.preferences.showKeyboard = preferences.showKeyboard;
      }
      if (typeof preferences.dailyGoalMinutes === 'number') {
        user.preferences.dailyGoalMinutes = Math.min(180, Math.max(5, preferences.dailyGoalMinutes));
      }
    }

    await user.save();
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
};

export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      $or: [{ userId: req.user._id }, { isGlobal: true }],
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({ success: true, notifications });
  } catch (err) {
    next(err);
  }
};
