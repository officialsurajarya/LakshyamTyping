import Achievement from '../models/Achievement.js';
import UserAchievement from '../models/UserAchievement.js';
import DailyChallenge from '../models/DailyChallenge.js';
import UserChallenge from '../models/UserChallenge.js';
import UserProgress from '../models/UserProgress.js';
import GameResult from '../models/GameResult.js';
import Activity from '../models/Activity.js';
import Notification from '../models/Notification.js';
import { calculateLevelFromXP, getPeriodKeys } from '../utils/metrics.js';

export const evaluateAndUnlockAchievements = async (user, latestContext = {}) => {
  const [achievements, existingUnlocks, completedProgress, uniqueGames] = await Promise.all([
    Achievement.find({ isActive: true }).lean(),
    UserAchievement.find({ userId: user._id }).lean(),
    UserProgress.find({ userId: user._id, status: 'completed' }).lean(),
    GameResult.distinct('gameSlug', { userId: user._id }),
  ]);

  const unlockedSet = new Set(existingUnlocks.map((u) => String(u.achievementId)));
  const newlyUnlocked = [];
  let bonusXP = 0;

  const enLessonsCompleted = completedProgress.filter((p) => p.language === 'en').length;
  const hiLessonsCompleted = completedProgress.filter((p) => p.language === 'hi').length;
  const totalLessonsCompleted = completedProgress.length;

  for (const ach of achievements) {
    if (unlockedSet.has(String(ach._id))) continue;

    let qualified = false;
    switch (ach.conditionType) {
      case 'lessons_completed':
        qualified = totalLessonsCompleted >= ach.threshold;
        break;
      case 'english_lessons':
        qualified = enLessonsCompleted >= ach.threshold;
        break;
      case 'hindi_lessons':
        qualified = hiLessonsCompleted >= ach.threshold;
        break;
      case 'wpm_reached':
        qualified = Math.max(user.stats.bestWPM || 0, latestContext.wpm || 0) >= ach.threshold;
        break;
      case 'english_wpm':
        qualified =
          Math.max(
            user.stats.bestEnglishWPM || 0,
            latestContext.language === 'en' ? latestContext.wpm || 0 : 0
          ) >= ach.threshold;
        break;
      case 'hindi_wpm':
        qualified =
          Math.max(
            user.stats.bestHindiWPM || 0,
            latestContext.language === 'hi' ? latestContext.wpm || 0 : 0
          ) >= ach.threshold;
        break;
      case 'accuracy_reached':
        qualified = (latestContext.accuracy || 0) >= ach.threshold && (latestContext.totalChars || 0) >= 25;
        break;
      case 'streak_days':
        qualified = (user.stats.currentStreak || 0) >= ach.threshold;
        break;
      case 'games_played':
        qualified = (user.stats.gamesPlayed || 0) >= ach.threshold;
        break;
      case 'unique_games_played':
        qualified = uniqueGames.length >= ach.threshold;
        break;
      default:
        qualified = false;
    }

    if (qualified) {
      try {
        await UserAchievement.create({
          userId: user._id,
          achievementId: ach._id,
          achievementCode: ach.code,
          xpAwarded: true,
        });
        bonusXP += ach.xpReward || 0;
        if (ach.unlockTheme && !user.unlockedThemes.includes(ach.unlockTheme)) {
          user.unlockedThemes.push(ach.unlockTheme);
        }
        newlyUnlocked.push(ach);

        await Activity.create({
          userId: user._id,
          type: 'achievement_unlocked',
          title: `Unlocked: ${ach.title}`,
          summary: ach.description,
          language: ach.language || 'all',
          xpEarned: ach.xpReward || 0,
        });

        await Notification.create({
          userId: user._id,
          title: `Achievement Unlocked: ${ach.title}`,
          message: `You earned +${ach.xpReward} XP for "${ach.title}".`,
          type: 'achievement',
        });
      } catch (err) {
        if (err.code !== 11000) throw err;
      }
    }
  }

  if (bonusXP > 0) {
    user.stats.totalXP = (user.stats.totalXP || 0) + bonusXP;
    user.stats.level = calculateLevelFromXP(user.stats.totalXP);
  }

  return { newlyUnlocked, bonusXP };
};

export const updateChallengeProgress = async (user, event = {}) => {
  const { dailyKey, weeklyKey } = getPeriodKeys();
  const activeChallenges = await DailyChallenge.find({ isActive: true }).lean();
  const updated = [];

  for (const ch of activeChallenges) {
    const periodKey = ch.type === 'weekly' ? weeklyKey : dailyKey;
    let delta = 0;
    let absoluteValue = null;

    if (ch.language !== 'all' && event.language && ch.language !== event.language) {
      continue;
    }

    switch (ch.metric) {
      case 'lessons_completed':
        if (event.type === 'lesson_completed') delta = 1;
        break;
      case 'practice_minutes':
        if (event.durationSeconds) delta = Math.max(1, Math.round(event.durationSeconds / 60));
        break;
      case 'accuracy_target':
        if (typeof event.accuracy === 'number' && event.accuracy >= ch.targetValue) {
          absoluteValue = ch.targetValue;
        }
        break;
      case 'wpm_target':
        if (typeof event.wpm === 'number' && event.wpm >= ch.targetValue) {
          absoluteValue = ch.targetValue;
        }
        break;
      case 'games_played':
        if (event.type === 'game_played') delta = 1;
        break;
      case 'hindi_exercise':
        if (event.language === 'hi' && (event.type === 'typing_result' || event.type === 'lesson_completed')) {
          delta = 1;
        }
        break;
      case 'english_exercise':
        if (event.language === 'en' && (event.type === 'typing_result' || event.type === 'lesson_completed')) {
          delta = 1;
        }
        break;
      default:
        break;
    }

    if (delta === 0 && absoluteValue === null) continue;

    let uc = await UserChallenge.findOne({
      userId: user._id,
      challengeId: ch._id,
      periodKey,
    });

    if (!uc) {
      uc = new UserChallenge({
        userId: user._id,
        challengeId: ch._id,
        periodKey,
        progress: 0,
      });
    }

    if (absoluteValue !== null) {
      uc.progress = Math.max(uc.progress, absoluteValue);
    } else {
      uc.progress = Math.min(ch.targetValue, uc.progress + delta);
    }

    if (!uc.completed && uc.progress >= ch.targetValue) {
      uc.completed = true;
      uc.completedAt = new Date();
    }

    await uc.save();
    updated.push({ challenge: ch, userChallenge: uc });
  }

  return updated;
};
