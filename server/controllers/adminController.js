import crypto from 'crypto';
import User from '../models/User.js';
import Certificate from '../models/Certificate.js';
import Lesson from '../models/Lesson.js';
import Exercise from '../models/Exercise.js';
import Game from '../models/Game.js';
import GameResult from '../models/GameResult.js';
import TypingResult from '../models/TypingResult.js';
import UserProgress from '../models/UserProgress.js';
import Achievement from '../models/Achievement.js';
import DailyChallenge from '../models/DailyChallenge.js';
import Notification from '../models/Notification.js';
import PlatformSettings from '../models/PlatformSettings.js';

export const getAdminDashboard = async (_req, res, next) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [
      totalUsers,
      activeUsers,
      lessonsCompleted,
      typingTestsTaken,
      totalGamesPlayed,
      popularGames,
      languageStats,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ 'stats.lastPracticeDate': { $gte: sevenDaysAgo } }),
      UserProgress.countDocuments({ status: 'completed' }),
      TypingResult.countDocuments(),
      GameResult.countDocuments(),
      GameResult.aggregate([
        { $group: { _id: '$gameSlug', plays: { $sum: 1 }, avgScore: { $avg: '$score' } } },
        { $sort: { plays: -1 } },
        { $limit: 5 },
      ]),
      TypingResult.aggregate([
        { $group: { _id: '$language', count: { $sum: 1 }, avgWPM: { $avg: '$wpm' } } },
      ]),
    ]);

    res.json({
      success: true,
      dashboard: {
        totalUsers,
        registeredUsers: totalUsers,
        activeUsers,
        lessonsCompleted,
        typingTestsTaken,
        totalGamesPlayed,
        popularGames: popularGames.map((g) => ({
          gameSlug: g._id,
          plays: g.plays,
          avgScore: Math.round(g.avgScore || 0),
        })),
        languageUsage: languageStats.map((l) => ({
          language: l._id,
          sessions: l.count,
          avgWPM: Math.round((l.avgWPM || 0) * 10) / 10,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminUsers = async (req, res, next) => {
  try {
    const { search = '', role = '', status = '' } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const filter = {};

    if (search) {
      filter.$or = [
        { displayName: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role === 'user' || role === 'admin') filter.role = role;
    if (status === 'suspended') filter.isSuspended = true;
    if (status === 'active') filter.isSuspended = false;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

export const updateAdminUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { displayName, username, email, role, isSuspended, password, preferredLanguage } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    if (typeof displayName === 'string' && displayName.trim()) {
      user.displayName = displayName.trim();
    }
    if (typeof username === 'string' && username.trim()) {
      const normalizedUsername = username.trim().toLowerCase();
      if (normalizedUsername !== user.username) {
        const exists = await User.findOne({ username: normalizedUsername, _id: { $ne: id } }).lean();
        if (exists) return res.status(409).json({ success: false, message: 'Username is already taken.' });
        user.username = normalizedUsername;
      }
    }
    if (typeof email === 'string' && email.trim()) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const exists = await User.findOne({ email: normalizedEmail, _id: { $ne: id } }).lean();
        if (exists) return res.status(409).json({ success: false, message: 'Email is already registered.' });
        user.email = normalizedEmail;
      }
    }
    if (role === 'user' || role === 'admin') user.role = role;
    if (typeof isSuspended === 'boolean') user.isSuspended = isSuspended;
    if (preferredLanguage === 'en' || preferredLanguage === 'hi') {
      user.preferences = { ...user.preferences, preferredLanguage };
    }
    if (typeof password === 'string' && password.trim().length > 0) {
      if (password.trim().length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
      }
      user.password = password.trim();
    }

    await user.save();
    res.json({ success: true, message: 'User updated.', user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

export const deleteAdminUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (String(req.user._id) === String(id)) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account.' });
    }
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: 'User deleted.' });
  } catch (err) {
    next(err);
  }
};

export const getAdminAnalytics = async (_req, res, next) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [userGrowth, dailyTests] = await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            newUsers: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      TypingResult.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            tests: { $sum: 1 },
            avgWPM: { $avg: '$wpm' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      analytics: {
        userGrowth: userGrowth.map((u) => ({ date: u._id, newUsers: u.newUsers })),
        dailyTests: dailyTests.map((t) => ({
          date: t._id,
          tests: t.tests,
          avgWPM: Math.round((t.avgWPM || 0) * 10) / 10,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

// Generic CRUD factory for admin resources
const makeCrud = (Model, resourceName) => ({
  list: async (req, res, next) => {
    try {
      const items = await Model.find().sort({ createdAt: -1 }).lean();
      res.json({ success: true, [resourceName]: items });
    } catch (err) {
      next(err);
    }
  },
  create: async (req, res, next) => {
    try {
      const item = await Model.create(req.body);
      res.status(201).json({ success: true, item });
    } catch (err) {
      next(err);
    }
  },
  update: async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!item) return res.status(404).json({ success: false, message: 'Resource not found.' });
      res.json({ success: true, item });
    } catch (err) {
      next(err);
    }
  },
  remove: async (req, res, next) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ success: false, message: 'Resource not found.' });
      res.json({ success: true, message: 'Deleted successfully.' });
    } catch (err) {
      next(err);
    }
  },
});

export const adminLessons = makeCrud(Lesson, 'lessons');
export const adminExercises = makeCrud(Exercise, 'exercises');
export const adminGames = makeCrud(Game, 'games');
export const adminAchievements = makeCrud(Achievement, 'achievements');
export const adminChallenges = makeCrud(DailyChallenge, 'challenges');

export const listAnnouncements = async (_req, res, next) => {
  try {
    const announcements = await Notification.find({ isGlobal: true })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.json({ success: true, announcements });
  } catch (err) {
    next(err);
  }
};

export const deleteAnnouncement = async (req, res, next) => {
  try {
    const item = await Notification.findOneAndDelete({ _id: req.params.id, isGlobal: true });
    if (!item) return res.status(404).json({ success: false, message: 'Announcement not found.' });
    res.json({ success: true, message: 'Announcement deleted.' });
  } catch (err) {
    next(err);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const { title, message } = req.body;
    const announcement = await Notification.create({
      title,
      message,
      type: 'announcement',
      isGlobal: true,
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, announcement });
  } catch (err) {
    next(err);
  }
};

export const listAdminCertificates = async (req, res, next) => {
  try {
    const { search = '' } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { certificateId: { $regex: search, $options: 'i' } },
        { recipientName: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
      ];
    }
    const certificates = await Certificate.find(filter)
      .populate('userId', 'username email displayName')
      .sort({ issuedAt: -1 })
      .limit(100)
      .lean();
    res.json({ success: true, certificates });
  } catch (err) {
    next(err);
  }
};

export const issueAdminCertificate = async (req, res, next) => {
  try {
    const { userId, type = 'wpm_milestone', title, achievementText, language = 'en', verifiedWPM = 0, verifiedAccuracy = 0 } = req.body;
    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const existing = await Certificate.findOne({ userId, type });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'User already holds a certificate of this type.',
      });
    }

    const year = new Date().getFullYear();
    const code = crypto.randomBytes(3).toString('hex').toUpperCase();
    const cert = await Certificate.create({
      certificateId: `TM-${year}-${code}`,
      userId,
      recipientName: user.displayName,
      type,
      title: title || 'Lakshyam Typing Certified Typist',
      achievementText: achievementText || 'Awarded by Lakshyam Typing Administrator for verified typing excellence.',
      language,
      verifiedWPM: Number(verifiedWPM) || user.stats?.bestWPM || 0,
      verifiedAccuracy: Number(verifiedAccuracy) || user.stats?.averageAccuracy || 0,
    });
    res.status(201).json({ success: true, certificate: cert });
  } catch (err) {
    next(err);
  }
};

export const deleteAdminCertificate = async (req, res, next) => {
  try {
    const cert = await Certificate.findByIdAndDelete(req.params.id);
    if (!cert) return res.status(404).json({ success: false, message: 'Certificate not found.' });
    res.json({ success: true, message: 'Certificate revoked and deleted.' });
  } catch (err) {
    next(err);
  }
};

export const getAdminLeaderboard = async (req, res, next) => {
  try {
    const { category = 'overall_wpm' } = req.query;
    let sortField = { 'stats.bestWPM': -1, 'stats.averageAccuracy': -1 };
    if (category === 'xp') sortField = { 'stats.totalXP': -1, 'stats.bestWPM': -1 };
    else if (category === 'accuracy') sortField = { 'stats.averageAccuracy': -1, 'stats.bestWPM': -1 };
    else if (category === 'hindi') sortField = { 'stats.bestHindiWPM': -1 };
    else if (category === 'english') sortField = { 'stats.bestEnglishWPM': -1 };

    const users = await User.find({ role: { $ne: 'admin' } })
      .select('username displayName email isSuspended stats createdAt')
      .sort(sortField)
      .limit(50)
      .lean();

    res.json({
      success: true,
      leaderboard: users.map((u, idx) => ({
        rank: idx + 1,
        ...u,
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const resetUserLeaderboardStats = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        $set: {
          'stats.bestWPM': 0,
          'stats.bestEnglishWPM': 0,
          'stats.bestHindiWPM': 0,
          'stats.averageAccuracy': 0,
          'stats.totalXP': 0,
          'stats.level': 1,
          'stats.totalTests': 0,
        },
      },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: `Leaderboard stats reset for @${user.username}.`, user });
  } catch (err) {
    next(err);
  }
};

export const getSettings = async (_req, res, next) => {
  try {
    let settings = await PlatformSettings.findOne({ key: 'default' }).lean();
    if (!settings) {
      settings = await PlatformSettings.create({ key: 'default' });
    }
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const allowed = [
      'appName',
      'tagline',
      'defaultLanguage',
      'maintenanceMode',
      'allowRegistration',
      'allowGuestMode',
      'aiProvider',
      'aiModel',
      'announcementBanner',
    ];
    const update = { updatedBy: req.user._id };
    for (const k of allowed) {
      if (req.body[k] !== undefined) update[k] = req.body[k];
    }

    const settings = await PlatformSettings.findOneAndUpdate(
      { key: 'default' },
      { $set: update },
      { new: true, upsert: true }
    );
    res.json({ success: true, message: 'Platform settings saved.', settings });
  } catch (err) {
    next(err);
  }
};
