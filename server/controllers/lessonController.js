import Lesson from '../models/Lesson.js';
import Exercise from '../models/Exercise.js';
import UserProgress from '../models/UserProgress.js';
import Activity from '../models/Activity.js';
import { calculateLevelFromXP, computeVerifiedMetrics, updateStreak } from '../utils/metrics.js';
import {
  evaluateAndUnlockAchievements,
  updateChallengeProgress,
} from '../services/gamificationService.js';

export const getLessons = async (req, res, next) => {
  try {
    const { language } = req.query;
    const filter = { isPublished: true };
    if (language === 'en' || language === 'hi') filter.language = language;

    const lessons = await Lesson.find(filter).sort({ language: 1, levelNumber: 1 }).lean();

    let progressMap = new Map();
    if (req.user) {
      const progressList = await UserProgress.find({ userId: req.user._id }).lean();
      progressMap = new Map(progressList.map((p) => [String(p.lessonId), p]));
    }

    const enriched = lessons.map((lesson) => {
      const prog = progressMap.get(String(lesson._id));
      let unlocked = lesson.levelNumber === 1;
      if (req.user && lesson.levelNumber > 1) {
        const prevLesson = lessons.find(
          (l) => l.language === lesson.language && l.levelNumber === lesson.levelNumber - 1
        );
        const prevProg = prevLesson ? progressMap.get(String(prevLesson._id)) : null;
        if (prevProg && prevProg.status === 'completed') unlocked = true;
        if (prog && (prog.status === 'in_progress' || prog.status === 'completed')) unlocked = true;
      }
      // Guests can explore Level 1 and preview all lessons
      return {
        ...lesson,
        unlocked,
        progress: prog || {
          status: unlocked ? 'in_progress' : 'locked',
          completedExerciseIds: [],
          bestWPM: 0,
          bestAccuracy: 0,
          assessmentPassed: false,
        },
      };
    });

    res.json({ success: true, lessons: enriched });
  } catch (err) {
    next(err);
  }
};

export const getLessonById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const lesson = id.match(/^[0-9a-fA-F]{24}$/)
      ? await Lesson.findById(id).lean()
      : await Lesson.findOne({ slug: id }).lean();

    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    const exercises = await Exercise.find({ lessonId: lesson._id }).sort({ order: 1 }).lean();
    let progress = null;
    if (req.user) {
      progress = await UserProgress.findOne({ userId: req.user._id, lessonId: lesson._id }).lean();
    }

    res.json({
      success: true,
      lesson,
      exercises,
      progress,
    });
  } catch (err) {
    next(err);
  }
};

export const getLessonExercises = async (req, res, next) => {
  try {
    const { id } = req.params;
    const lesson = id.match(/^[0-9a-fA-F]{24}$/)
      ? await Lesson.findById(id).lean()
      : await Lesson.findOne({ slug: id }).lean();

    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    const exercises = await Exercise.find({ lessonId: lesson._id }).sort({ order: 1 }).lean();
    res.json({ success: true, exercises });
  } catch (err) {
    next(err);
  }
};

export const completeLesson = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { exerciseId, correctChars = 0, incorrectChars = 0, durationSeconds = 30 } = req.body;

    const lesson = id.match(/^[0-9a-fA-F]{24}$/)
      ? await Lesson.findById(id)
      : await Lesson.findOne({ slug: id });

    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    const metrics = computeVerifiedMetrics({ correctChars, incorrectChars, durationSeconds });
    const exercises = await Exercise.find({ lessonId: lesson._id }).sort({ order: 1 }).lean();

    let progress = await UserProgress.findOne({ userId: req.user._id, lessonId: lesson._id });
    if (!progress) {
      progress = new UserProgress({
        userId: req.user._id,
        lessonId: lesson._id,
        levelNumber: lesson.levelNumber,
        language: lesson.language,
        status: 'in_progress',
        completedExerciseIds: [],
      });
    }

    progress.attempts += 1;
    progress.bestWPM = Math.max(progress.bestWPM || 0, metrics.wpm);
    progress.bestAccuracy = Math.max(progress.bestAccuracy || 0, metrics.accuracy);

    if (exerciseId && !progress.completedExerciseIds.some((eid) => String(eid) === String(exerciseId))) {
      progress.completedExerciseIds.push(exerciseId);
    }

    const assessmentEx = exercises.find((e) => e.type === 'assessment');
    const isAssessment =
      !exerciseId || (assessmentEx && String(assessmentEx._id) === String(exerciseId));

    let xpEarned = 0;
    let newlyCompleted = false;

    const passedThreshold =
      metrics.accuracy >= (lesson.unlockRequirement?.minAccuracy || 80);

    if (isAssessment && passedThreshold) {
      progress.assessmentPassed = true;
      progress.status = 'completed';
      if (!progress.completedAt) progress.completedAt = new Date();
      if (!progress.xpAwarded) {
        progress.xpAwarded = true;
        xpEarned = lesson.xpReward || 100;
        newlyCompleted = true;
      }
    } else if (exerciseId && !progress.xpAwarded) {
      xpEarned = 20;
    }

    await progress.save();

    if (xpEarned > 0) {
      req.user.stats.totalXP = (req.user.stats.totalXP || 0) + xpEarned;
      req.user.stats.level = calculateLevelFromXP(req.user.stats.totalXP);
    }

    if (newlyCompleted) {
      const completedTotal = await UserProgress.countDocuments({
        userId: req.user._id,
        status: 'completed',
      });
      req.user.stats.lessonsCompleted = completedTotal;

      await Activity.create({
        userId: req.user._id,
        type: 'lesson_completed',
        title: `Completed Level ${lesson.levelNumber}: ${lesson.title}`,
        summary: `${metrics.wpm} WPM • ${metrics.accuracy}% accuracy`,
        language: lesson.language,
        wpm: metrics.wpm,
        accuracy: metrics.accuracy,
        xpEarned,
      });
    }

    if (metrics.wpm > req.user.stats.bestWPM) req.user.stats.bestWPM = metrics.wpm;
    if (lesson.language === 'en' && metrics.wpm > req.user.stats.bestEnglishWPM) {
      req.user.stats.bestEnglishWPM = metrics.wpm;
    }
    if (lesson.language === 'hi' && metrics.wpm > req.user.stats.bestHindiWPM) {
      req.user.stats.bestHindiWPM = metrics.wpm;
    }
    req.user.stats.totalPracticeSeconds += metrics.durationSeconds;
    updateStreak(req.user);

    const { newlyUnlocked } = await evaluateAndUnlockAchievements(req.user, {
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      totalChars: metrics.totalChars,
      language: lesson.language,
    });

    await updateChallengeProgress(req.user, {
      type: newlyCompleted ? 'lesson_completed' : 'typing_result',
      language: lesson.language,
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      durationSeconds: metrics.durationSeconds,
    });

    await req.user.save();

    res.json({
      success: true,
      message: newlyCompleted
        ? `Level ${lesson.levelNumber} completed! +${xpEarned} XP earned.`
        : 'Exercise progress saved.',
      progress,
      metrics,
      xpEarned,
      newlyCompleted,
      newlyUnlockedAchievements: newlyUnlocked,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const getUserProgress = async (req, res, next) => {
  try {
    const progress = await UserProgress.find({ userId: req.user._id })
      .populate('lessonId', 'title levelNumber language slug xpReward')
      .sort({ levelNumber: 1 })
      .lean();
    res.json({ success: true, progress });
  } catch (err) {
    next(err);
  }
};

export const getLessonProgress = async (req, res, next) => {
  try {
    const { lessonId } = req.params;
    const progress = await UserProgress.findOne({ userId: req.user._id, lessonId }).lean();
    res.json({ success: true, progress });
  } catch (err) {
    next(err);
  }
};
