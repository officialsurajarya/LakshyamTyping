import User from '../models/User.js';
import TypingResult from '../models/TypingResult.js';

export const getLeaderboard = async (req, res, next) => {
  try {
    const { category = 'overall_wpm', language = 'all' } = req.query;
    const limit = Math.min(50, Math.max(5, parseInt(req.query.limit, 10) || 25));

    let sortField = { 'stats.bestWPM': -1, 'stats.averageAccuracy': -1 };
    if (category === 'xp') sortField = { 'stats.totalXP': -1, 'stats.bestWPM': -1 };
    else if (category === 'accuracy') sortField = { 'stats.averageAccuracy': -1, 'stats.bestWPM': -1 };
    else if (category === 'hindi' || language === 'hi') sortField = { 'stats.bestHindiWPM': -1 };
    else if (category === 'english' || language === 'en') sortField = { 'stats.bestEnglishWPM': -1 };

    const users = await User.find({
      isSuspended: false,
      role: { $ne: 'admin' },
      'stats.totalTests': { $gte: 0 },
    })
      .select('username displayName avatarColor stats createdAt')
      .sort(sortField)
      .limit(limit)
      .lean();

    const entries = users.map((u, idx) => {
      let score = u.stats?.bestWPM || 0;
      if (category === 'xp') score = u.stats?.totalXP || 0;
      else if (category === 'accuracy') score = u.stats?.averageAccuracy || 0;
      else if (category === 'hindi' || language === 'hi') score = u.stats?.bestHindiWPM || 0;
      else if (category === 'english' || language === 'en') score = u.stats?.bestEnglishWPM || 0;

      return {
        rank: idx + 1,
        username: u.username,
        displayName: u.displayName,
        avatarColor: u.avatarColor,
        level: u.stats?.level || 1,
        score,
        bestWPM: u.stats?.bestWPM || 0,
        accuracy: u.stats?.averageAccuracy || 0,
        totalXP: u.stats?.totalXP || 0,
        language: language === 'hi' || category === 'hindi' ? 'hi' : language === 'en' || category === 'english' ? 'en' : 'all',
        period: 'all-time',
      };
    });

    res.json({ success: true, category, period: 'all-time', leaderboard: entries });
  } catch (err) {
    next(err);
  }
};

const getPeriodicLeaderboard = async (days, periodLabel, req, res, next) => {
  try {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const match = { createdAt: { $gte: since }, isVerified: true };
    if (req.query.language === 'en' || req.query.language === 'hi') {
      match.language = req.query.language;
    }

    const entries = await TypingResult.aggregate([
      { $match: match },
      { $sort: { wpm: -1, accuracy: -1 } },
      {
        $group: {
          _id: '$userId',
          bestWPM: { $first: '$wpm' },
          accuracy: { $first: '$accuracy' },
          language: { $first: '$language' },
          sessions: { $sum: 1 },
        },
      },
      { $sort: { bestWPM: -1, accuracy: -1 } },
      { $limit: 25 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $match: { 'user.isSuspended': { $ne: true }, 'user.role': { $ne: 'admin' } } },
      {
        $project: {
          _id: 0,
          username: '$user.username',
          displayName: '$user.displayName',
          avatarColor: '$user.avatarColor',
          level: '$user.stats.level',
          score: '$bestWPM',
          bestWPM: 1,
          accuracy: 1,
          language: 1,
          sessions: 1,
        },
      },
    ]);

    res.json({
      success: true,
      period: periodLabel,
      leaderboard: entries.map((e, idx) => ({ rank: idx + 1, period: periodLabel, ...e })),
    });
  } catch (err) {
    next(err);
  }
};

export const getWeeklyLeaderboard = (req, res, next) =>
  getPeriodicLeaderboard(7, 'weekly', req, res, next);

export const getMonthlyLeaderboard = (req, res, next) =>
  getPeriodicLeaderboard(30, 'monthly', req, res, next);
