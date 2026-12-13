import TypingResult from '../models/TypingResult.js';
import GameResult from '../models/GameResult.js';
import UserProgress from '../models/UserProgress.js';
import Activity from '../models/Activity.js';
import UserAchievement from '../models/UserAchievement.js';
import DailyChallenge from '../models/DailyChallenge.js';
import UserChallenge from '../models/UserChallenge.js';
import { getPeriodKeys, getXPForNextLevel } from '../utils/metrics.js';

export const getDashboardOverview = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { dailyKey } = getPeriodKeys();

    const [
      recentResults,
      recentActivities,
      recentAchievements,
      progressList,
      dailyChallenges,
      userDailyChallenges,
    ] = await Promise.all([
      TypingResult.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),
      Activity.find({ userId }).sort({ createdAt: -1 }).limit(8).lean(),
      UserAchievement.find({ userId }).populate('achievementId').sort({ unlockedAt: -1 }).limit(5).lean(),
      UserProgress.find({ userId }).lean(),
      DailyChallenge.find({ isActive: true, type: 'daily' }).limit(4).lean(),
      UserChallenge.find({ userId, periodKey: dailyKey }).lean(),
    ]);

    const ucMap = new Map(userDailyChallenges.map((u) => [String(u.challengeId), u]));
    const missions = dailyChallenges.map((ch) => ({
      ...ch,
      progress: ucMap.get(String(ch._id))?.progress || 0,
      completed: ucMap.get(String(ch._id))?.completed || false,
      xpClaimed: ucMap.get(String(ch._id))?.xpClaimed || false,
    }));

    const enCompleted = progressList.filter((p) => p.language === 'en' && p.status === 'completed').length;
    const hiCompleted = progressList.filter((p) => p.language === 'hi' && p.status === 'completed').length;
    const currentWPM = recentResults[0]?.wpm || 0;

    res.json({
      success: true,
      overview: {
        user: req.user.toSafeObject(),
        currentWPM,
        nextLevelXP: getXPForNextLevel(req.user.stats.level || 1),
        englishProgress: {
          lessonsCompleted: enCompleted,
          totalLessons: 10,
          bestWPM: req.user.stats.bestEnglishWPM || 0,
        },
        hindiProgress: {
          lessonsCompleted: hiCompleted,
          totalLessons: 10,
          bestWPM: req.user.stats.bestHindiWPM || 0,
        },
        dailyMissions: missions,
        recentActivities,
        recentAchievements,
        recentResults,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const days = Math.min(365, Math.max(7, parseInt(req.query.days, 10) || 30));
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const filter = { userId, createdAt: { $gte: since } };
    if (req.query.language === 'en' || req.query.language === 'hi') {
      filter.language = req.query.language;
    }
    if (req.query.mode && req.query.mode !== 'all') {
      filter.mode = req.query.mode;
    }

    const [typingResults, gameResults, progress] = await Promise.all([
      TypingResult.find(filter).sort({ createdAt: 1 }).lean(),
      GameResult.find({ userId, createdAt: { $gte: since } }).sort({ createdAt: 1 }).lean(),
      UserProgress.find({ userId }).lean(),
    ]);

    // Time-series points for WPM & Accuracy charts
    const timeline = typingResults.map((r) => ({
      date: new Date(r.createdAt).toISOString().slice(0, 10),
      wpm: r.wpm,
      rawWPM: r.rawWPM,
      accuracy: r.accuracy,
      language: r.language,
      mode: r.mode,
    }));

    // Daily practice duration aggregation
    const durationByDay = {};
    for (const r of typingResults) {
      const day = new Date(r.createdAt).toISOString().slice(0, 10);
      durationByDay[day] = (durationByDay[day] || 0) + Math.round((r.durationSeconds || 0) / 60 * 10) / 10;
    }
    for (const g of gameResults) {
      const day = new Date(g.createdAt).toISOString().slice(0, 10);
      durationByDay[day] = (durationByDay[day] || 0) + Math.round((g.durationSeconds || 0) / 60 * 10) / 10;
    }

    const dailyDuration = Object.entries(durationByDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, minutes]) => ({ date, minutes: Math.round(minutes * 10) / 10 }));

    // Game performance breakdown
    const gameMap = {};
    for (const g of gameResults) {
      if (!gameMap[g.gameSlug]) {
        gameMap[g.gameSlug] = { game: g.gameSlug, plays: 0, bestScore: 0, avgWPM: 0, totalWPM: 0 };
      }
      gameMap[g.gameSlug].plays += 1;
      gameMap[g.gameSlug].bestScore = Math.max(gameMap[g.gameSlug].bestScore, g.score);
      gameMap[g.gameSlug].totalWPM += g.wpm || 0;
    }
    const gamePerformance = Object.values(gameMap).map((g) => ({
      game: g.game,
      plays: g.plays,
      bestScore: g.bestScore,
      avgWPM: Math.round((g.totalWPM / g.plays) * 10) / 10,
    }));

    // Hindi vs English comparison
    const en = typingResults.filter((r) => r.language === 'en');
    const hi = typingResults.filter((r) => r.language === 'hi');
    const avg = (arr, k) =>
      arr.length ? Math.round((arr.reduce((s, r) => s + r[k], 0) / arr.length) * 10) / 10 : 0;

    const languageComparison = [
      {
        language: 'English',
        sessions: en.length,
        avgWPM: avg(en, 'wpm'),
        bestWPM: en.length ? Math.max(...en.map((r) => r.wpm)) : 0,
        avgAccuracy: avg(en, 'accuracy'),
      },
      {
        language: 'Hindi',
        sessions: hi.length,
        avgWPM: avg(hi, 'wpm'),
        bestWPM: hi.length ? Math.max(...hi.map((r) => r.wpm)) : 0,
        avgAccuracy: avg(hi, 'accuracy'),
      },
    ];

    res.json({
      success: true,
      analytics: {
        timeline,
        dailyDuration,
        gamePerformance,
        languageComparison,
        lessonCompletion: {
          english: progress.filter((p) => p.language === 'en' && p.status === 'completed').length,
          hindi: progress.filter((p) => p.language === 'hi' && p.status === 'completed').length,
        },
        summary: {
          totalSessions: typingResults.length,
          bestWPM: typingResults.length ? Math.max(...typingResults.map((r) => r.wpm)) : 0,
          avgWPM: avg(typingResults, 'wpm'),
          avgAccuracy: avg(typingResults, 'accuracy'),
          totalGames: gameResults.length,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
