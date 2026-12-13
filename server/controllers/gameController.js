import Game from '../models/Game.js';
import GameResult from '../models/GameResult.js';
import Activity from '../models/Activity.js';
import { calculateLevelFromXP, updateStreak } from '../utils/metrics.js';
import {
  evaluateAndUnlockAchievements,
  updateChallengeProgress,
} from '../services/gamificationService.js';

export const getGames = async (req, res, next) => {
  try {
    const games = await Game.find({ isEnabled: true }).sort({ number: 1 }).lean();

    let highScoreMap = new Map();
    if (req.user) {
      const bests = await GameResult.aggregate([
        { $match: { userId: req.user._id } },
        { $group: { _id: '$gameSlug', bestScore: { $max: '$score' }, plays: { $sum: 1 } } },
      ]);
      highScoreMap = new Map(bests.map((b) => [b._id, b]));
    }

    const enriched = games.map((g) => ({
      ...g,
      userHighScore: highScoreMap.get(g.slug)?.bestScore || 0,
      userPlays: highScoreMap.get(g.slug)?.plays || 0,
    }));

    res.json({ success: true, games: enriched });
  } catch (err) {
    next(err);
  }
};

export const getGameById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const game = id.match(/^[0-9a-fA-F]{24}$/)
      ? await Game.findById(id).lean()
      : await Game.findOne({ slug: id }).lean();

    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found.' });
    }

    res.json({ success: true, game });
  } catch (err) {
    next(err);
  }
};

export const saveGameResult = async (req, res, next) => {
  try {
    const {
      gameSlug,
      language = 'en',
      difficulty = 'medium',
      score = 0,
      wpm = 0,
      accuracy = 100,
      levelReached = 1,
      durationSeconds = 60,
    } = req.body;

    const game = await Game.findOne({ slug: gameSlug });
    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found.' });
    }

    // Server-side sanity bounds on score & WPM
    const safeScore = Math.min(50000, Math.max(0, Math.round(Number(score) || 0)));
    const safeWPM = Math.min(250, Math.max(0, Math.round((Number(wpm) || 0) * 10) / 10));
    const safeAccuracy = Math.min(100, Math.max(0, Math.round((Number(accuracy) || 0) * 10) / 10));
    const safeDuration = Math.max(5, Math.min(1800, Math.round(Number(durationSeconds) || 60)));

    const diffMultiplier = game.difficulties?.[difficulty]?.xpMultiplier || 1;
    const xpEarned = Math.min(
      150,
      Math.max(15, Math.round((game.baseXP || 50) * diffMultiplier * (safeAccuracy / 100)))
    );

    const result = await GameResult.create({
      userId: req.user._id,
      gameId: game._id,
      gameSlug: game.slug,
      language: language === 'hi' ? 'hi' : 'en',
      difficulty: ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium',
      score: safeScore,
      wpm: safeWPM,
      accuracy: safeAccuracy,
      levelReached: Math.max(1, Number(levelReached) || 1),
      durationSeconds: safeDuration,
      xpEarned,
      isVerified: true,
    });

    req.user.stats.gamesPlayed = (req.user.stats.gamesPlayed || 0) + 1;
    req.user.stats.totalXP = (req.user.stats.totalXP || 0) + xpEarned;
    req.user.stats.level = calculateLevelFromXP(req.user.stats.totalXP);
    req.user.stats.totalPracticeSeconds =
      (req.user.stats.totalPracticeSeconds || 0) + safeDuration;
    updateStreak(req.user);

    await Activity.create({
      userId: req.user._id,
      type: 'game_played',
      title: `Played ${game.name} — Score: ${safeScore}`,
      summary: `${difficulty.toUpperCase()} • ${safeWPM} WPM • ${safeAccuracy}% accuracy`,
      language: result.language,
      wpm: safeWPM,
      accuracy: safeAccuracy,
      xpEarned,
    });

    const { newlyUnlocked } = await evaluateAndUnlockAchievements(req.user, {
      wpm: safeWPM,
      accuracy: safeAccuracy,
      language: result.language,
    });

    await updateChallengeProgress(req.user, {
      type: 'game_played',
      language: result.language,
      wpm: safeWPM,
      accuracy: safeAccuracy,
      durationSeconds: safeDuration,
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

export const getGameLeaderboard = async (req, res, next) => {
  try {
    const { gameSlug, language } = req.query;
    const match = {};
    if (gameSlug) match.gameSlug = gameSlug;
    if (language === 'en' || language === 'hi') match.language = language;

    const entries = await GameResult.aggregate([
      { $match: match },
      { $sort: { score: -1, createdAt: 1 } },
      {
        $group: {
          _id: { userId: '$userId', gameSlug: '$gameSlug' },
          bestScore: { $first: '$score' },
          wpm: { $first: '$wpm' },
          accuracy: { $first: '$accuracy' },
          language: { $first: '$language' },
          difficulty: { $first: '$difficulty' },
          achievedAt: { $first: '$createdAt' },
        },
      },
      { $sort: { bestScore: -1 } },
      { $limit: 25 },
      {
        $lookup: {
          from: 'users',
          localField: '_id.userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $match: { 'user.isSuspended': { $ne: true }, 'user.role': { $ne: 'admin' } } },
      {
        $project: {
          _id: 0,
          gameSlug: '$_id.gameSlug',
          score: '$bestScore',
          wpm: 1,
          accuracy: 1,
          language: 1,
          difficulty: 1,
          achievedAt: 1,
          username: '$user.username',
          displayName: '$user.displayName',
          avatarColor: '$user.avatarColor',
        },
      },
    ]);

    res.json({
      success: true,
      leaderboard: entries.map((e, idx) => ({ rank: idx + 1, ...e })),
    });
  } catch (err) {
    next(err);
  }
};
