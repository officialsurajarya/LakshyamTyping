import TypingResult from '../models/TypingResult.js';
import Activity from '../models/Activity.js';
import { calculateLevelFromXP, computeVerifiedMetrics, updateStreak } from '../utils/metrics.js';
import {
  evaluateAndUnlockAchievements,
  updateChallengeProgress,
} from '../services/gamificationService.js';

export const saveTypingResult = async (req, res, next) => {
  try {
    const {
      language = 'en',
      mode = 'practice',
      practiceSubMode = 'words',
      lessonId = null,
      exerciseId = null,
      correctChars = 0,
      incorrectChars = 0,
      durationSeconds = 15,
      consistency = 100,
      completionPercentage = 100,
      weakKeys = [],
      errorBigrams = [],
    } = req.body;

    const metrics = computeVerifiedMetrics({
      correctChars,
      incorrectChars,
      durationSeconds,
      consistency,
      completionPercentage,
    });

    // Server-calculated XP reward based on verified metrics (capped per session)
    const xpEarned = Math.min(
      120,
      Math.max(10, Math.round(metrics.wpm * 0.6 + metrics.accuracy * 0.25 + Math.min(25, metrics.durationSeconds / 12)))
    );

    const sanitizedWeakKeys = Array.isArray(weakKeys)
      ? weakKeys.slice(0, 20).map((wk) => ({
          key: String(wk.key || '').slice(0, 8),
          errors: Math.max(0, Number(wk.errors) || 0),
          attempts: Math.max(1, Number(wk.attempts) || 1),
        }))
      : [];

    const sanitizedBigrams = Array.isArray(errorBigrams)
      ? errorBigrams.slice(0, 15).map((bg) => ({
          bigram: String(bg.bigram || '').slice(0, 10),
          count: Math.max(1, Number(bg.count) || 1),
        }))
      : [];

    const result = await TypingResult.create({
      userId: req.user._id,
      language: language === 'hi' ? 'hi' : 'en',
      mode,
      practiceSubMode,
      lessonId: lessonId || null,
      exerciseId: exerciseId || null,
      ...metrics,
      weakKeys: sanitizedWeakKeys,
      errorBigrams: sanitizedBigrams,
      xpEarned,
      isVerified: true,
    });

    // Update user aggregate stats
    const prevTests = req.user.stats.totalTests || 0;
    const prevAvgAcc = req.user.stats.averageAccuracy || 0;
    const newTotalTests = prevTests + 1;
    req.user.stats.averageAccuracy =
      Math.round(((prevAvgAcc * prevTests + metrics.accuracy) / newTotalTests) * 10) / 10;
    req.user.stats.totalTests = newTotalTests;
    req.user.stats.totalPracticeSeconds =
      (req.user.stats.totalPracticeSeconds || 0) + metrics.durationSeconds;
    req.user.stats.totalXP = (req.user.stats.totalXP || 0) + xpEarned;
    req.user.stats.level = calculateLevelFromXP(req.user.stats.totalXP);

    if (metrics.wpm > (req.user.stats.bestWPM || 0)) {
      req.user.stats.bestWPM = metrics.wpm;
    }
    if (result.language === 'en' && metrics.wpm > (req.user.stats.bestEnglishWPM || 0)) {
      req.user.stats.bestEnglishWPM = metrics.wpm;
    }
    if (result.language === 'hi' && metrics.wpm > (req.user.stats.bestHindiWPM || 0)) {
      req.user.stats.bestHindiWPM = metrics.wpm;
    }

    updateStreak(req.user);

    await Activity.create({
      userId: req.user._id,
      type: mode === 'ai_drill' ? 'ai_drill' : 'typing_test',
      title: `${result.language === 'hi' ? 'Hindi' : 'English'} ${mode.replace('_', ' ')} (${metrics.wpm} WPM)`,
      summary: `Accuracy: ${metrics.accuracy}% • Duration: ${metrics.durationSeconds}s`,
      language: result.language,
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      xpEarned,
    });

    const { newlyUnlocked } = await evaluateAndUnlockAchievements(req.user, {
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      totalChars: metrics.totalChars,
      language: result.language,
    });

    await updateChallengeProgress(req.user, {
      type: 'typing_result',
      language: result.language,
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      durationSeconds: metrics.durationSeconds,
    });

    await req.user.save();

    res.status(201).json({
      success: true,
      result,
      xpEarned,
      newlyUnlockedAchievements: newlyUnlocked,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const getTypingHistory = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const filter = { userId: req.user._id };

    if (req.query.language === 'en' || req.query.language === 'hi') {
      filter.language = req.query.language;
    }
    if (req.query.mode) {
      filter.mode = req.query.mode;
    }

    const [results, total] = await Promise.all([
      TypingResult.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      TypingResult.countDocuments(filter),
    ]);

    res.json({
      success: true,
      results,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

export const getTypingStatistics = async (req, res, next) => {
  try {
    const results = await TypingResult.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const enResults = results.filter((r) => r.language === 'en');
    const hiResults = results.filter((r) => r.language === 'hi');

    const avg = (arr, field) =>
      arr.length ? Math.round((arr.reduce((s, r) => s + r[field], 0) / arr.length) * 10) / 10 : 0;

    res.json({
      success: true,
      statistics: {
        totalSessions: results.length,
        averageWPM: avg(results, 'wpm'),
        averageAccuracy: avg(results, 'accuracy'),
        bestWPM: results.length ? Math.max(...results.map((r) => r.wpm)) : 0,
        english: {
          sessions: enResults.length,
          averageWPM: avg(enResults, 'wpm'),
          bestWPM: enResults.length ? Math.max(...enResults.map((r) => r.wpm)) : 0,
          averageAccuracy: avg(enResults, 'accuracy'),
        },
        hindi: {
          sessions: hiResults.length,
          averageWPM: avg(hiResults, 'wpm'),
          bestWPM: hiResults.length ? Math.max(...hiResults.map((r) => r.wpm)) : 0,
          averageAccuracy: avg(hiResults, 'accuracy'),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getWeakKeys = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.language === 'en' || req.query.language === 'hi') {
      filter.language = req.query.language;
    }

    const results = await TypingResult.find(filter).sort({ createdAt: -1 }).limit(30).lean();
    const map = new Map();

    for (const r of results) {
      for (const wk of r.weakKeys || []) {
        const cur = map.get(wk.key) || { key: wk.key, errors: 0, attempts: 0 };
        cur.errors += wk.errors || 0;
        cur.attempts += wk.attempts || 1;
        map.set(wk.key, cur);
      }
    }

    const weakKeys = Array.from(map.values())
      .map((item) => ({
        ...item,
        errorRate: Math.round((item.errors / Math.max(1, item.attempts)) * 100),
      }))
      .sort((a, b) => b.errors - a.errors)
      .slice(0, 12);

    res.json({ success: true, weakKeys });
  } catch (err) {
    next(err);
  }
};
