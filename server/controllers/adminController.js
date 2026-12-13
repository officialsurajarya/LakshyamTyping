import User from '../models/User.js';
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
    const { role, isSuspended } = req.body;
    const update = {};
    if (role === 'user' || role === 'admin') update.role = role;
    if (typeof isSuspended === 'boolean') update.isSuspended = isSuspended;

    const user = await User.findByIdAndUpdate(id, update, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, message: 'User updated.', user });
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
