import DailyChallenge from '../models/DailyChallenge.js';
import UserChallenge from '../models/UserChallenge.js';
import Activity from '../models/Activity.js';
import { calculateLevelFromXP, getPeriodKeys } from '../utils/metrics.js';

export const getChallenges = async (req, res, next) => {
  try {
    const challenges = await DailyChallenge.find({ isActive: true }).sort({ type: 1, xpReward: 1 }).lean();
    const { dailyKey, weeklyKey } = getPeriodKeys();

    let userMap = new Map();
    if (req.user) {
      const records = await UserChallenge.find({
        userId: req.user._id,
        periodKey: { $in: [dailyKey, weeklyKey] },
      }).lean();
      userMap = new Map(records.map((r) => [String(r.challengeId), r]));
    }

    const now = new Date();
    const nextMidnightUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)
    );

    const enriched = challenges.map((ch) => {
      const uc = userMap.get(String(ch._id));
      return {
        ...ch,
        periodKey: ch.type === 'weekly' ? weeklyKey : dailyKey,
        progress: uc?.progress || 0,
        completed: uc?.completed || false,
        xpClaimed: uc?.xpClaimed || false,
        completedAt: uc?.completedAt || null,
      };
    });

    res.json({
      success: true,
      challenges: enriched,
      dailyKey,
      weeklyKey,
      resetAtUTC: nextMidnightUTC.toISOString(),
    });
  } catch (err) {
    next(err);
  }
};

export const getTodayChallenges = async (req, res, next) => {
  try {
    const { dailyKey } = getPeriodKeys();
    const challenges = await DailyChallenge.find({ isActive: true, type: 'daily' }).lean();
    let userMap = new Map();

    if (req.user) {
      const records = await UserChallenge.find({ userId: req.user._id, periodKey: dailyKey }).lean();
      userMap = new Map(records.map((r) => [String(r.challengeId), r]));
    }

    const enriched = challenges.map((ch) => {
      const uc = userMap.get(String(ch._id));
      return {
        ...ch,
        periodKey: dailyKey,
        progress: uc?.progress || 0,
        completed: uc?.completed || false,
        xpClaimed: uc?.xpClaimed || false,
      };
    });

    res.json({ success: true, dailyKey, challenges: enriched });
  } catch (err) {
    next(err);
  }
};

export const claimChallengeReward = async (req, res, next) => {
  try {
    const { id } = req.params;
    const challenge = await DailyChallenge.findById(id);
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge not found.' });
    }

    const { dailyKey, weeklyKey } = getPeriodKeys();
    const periodKey = challenge.type === 'weekly' ? weeklyKey : dailyKey;

    const uc = await UserChallenge.findOne({
      userId: req.user._id,
      challengeId: challenge._id,
      periodKey,
    });

    if (!uc || !uc.completed) {
      return res.status(400).json({
        success: false,
        message: 'Complete this challenge target before claiming its XP reward.',
      });
    }

    if (uc.xpClaimed) {
      return res.status(409).json({
        success: false,
        message: 'Reward for this challenge period has already been claimed.',
      });
    }

    uc.xpClaimed = true;
    await uc.save();

    req.user.stats.totalXP = (req.user.stats.totalXP || 0) + challenge.xpReward;
    req.user.stats.level = calculateLevelFromXP(req.user.stats.totalXP);
    await req.user.save();

    await Activity.create({
      userId: req.user._id,
      type: 'challenge_completed',
      title: `Claimed Mission: ${challenge.title}`,
      summary: `+${challenge.xpReward} XP (${periodKey})`,
      language: challenge.language,
      xpEarned: challenge.xpReward,
    });

    res.json({
      success: true,
      message: `Claimed +${challenge.xpReward} XP!`,
      xpEarned: challenge.xpReward,
      userChallenge: uc,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};
