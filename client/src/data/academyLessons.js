import { ENGLISH_LESSONS, HINDI_LESSONS } from './lessonsData.js';
import { saveGuestLessonCompletion } from '../utils/guestStorage.js';

const ACADEMY_PROGRESS_KEY = 'tm_academy_progress_v1';

const ALL_LESSONS = [...ENGLISH_LESSONS, ...HINDI_LESSONS].map((lesson) => ({
  ...lesson,
  _id: lesson.slug,
  exercises: (lesson.exercises || []).map((ex) => ({
    ...ex,
    _id: `${lesson.slug}::ex-${ex.order}`,
  })),
}));

const loadAcademyProgressMap = () => {
  try {
    const raw = localStorage.getItem(ACADEMY_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveAcademyProgressMap = (map) => {
  try {
    localStorage.setItem(ACADEMY_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
};

/** Return all Typing Academy lessons for a language with local unlock/progress state. */
export const getLocalLessons = (language) => {
  const progressMap = loadAcademyProgressMap();
  const filtered = ALL_LESSONS.filter(
    (l) => !language || (language !== 'en' && language !== 'hi') || l.language === language
  ).sort((a, b) => a.language.localeCompare(b.language) || a.levelNumber - b.levelNumber);

  return filtered.map((lesson) => {
    const prog = progressMap[lesson.slug];
    let unlocked = lesson.levelNumber === 1;
    if (lesson.levelNumber > 1) {
      const prevLesson = filtered.find(
        (l) => l.language === lesson.language && l.levelNumber === lesson.levelNumber - 1
      );
      const prevProg = prevLesson ? progressMap[prevLesson.slug] : null;
      if (prevProg?.status === 'completed') unlocked = true;
      if (prog && (prog.status === 'in_progress' || prog.status === 'completed')) unlocked = true;
    }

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
};

/** Return a single lesson and its exercises by slug (or _id) with local progress. */
export const getLocalLessonBySlug = (slugOrId) => {
  const lesson = ALL_LESSONS.find((l) => l.slug === slugOrId || l._id === slugOrId);
  if (!lesson) return null;

  const progressMap = loadAcademyProgressMap();
  const progress = progressMap[lesson.slug] || {
    status: 'in_progress',
    completedExerciseIds: [],
    bestWPM: 0,
    bestAccuracy: 0,
    assessmentPassed: false,
  };

  return {
    lesson,
    exercises: lesson.exercises,
    progress,
  };
};

/** Record exercise completion locally in localStorage without touching the DB. */
export const recordLocalExerciseCompletion = (lessonSlug, exerciseId, metrics = {}) => {
  const lesson = ALL_LESSONS.find((l) => l.slug === lessonSlug);
  if (!lesson) return { newlyCompleted: false, levelCompleted: false };

  const progressMap = loadAcademyProgressMap();
  const current = progressMap[lesson.slug] || {
    status: 'in_progress',
    completedExerciseIds: [],
    bestWPM: 0,
    bestAccuracy: 0,
    assessmentPassed: false,
  };

  const exIdStr = String(exerciseId);
  const alreadyDone = current.completedExerciseIds.includes(exIdStr);
  const completedExerciseIds = alreadyDone
    ? current.completedExerciseIds
    : [...current.completedExerciseIds, exIdStr];

  const wasCompleted = current.status === 'completed';
  const allExercisesDone =
    lesson.exercises.length > 0 &&
    lesson.exercises.every((ex) => completedExerciseIds.includes(String(ex._id)));
  const currentEx = lesson.exercises.find((ex) => String(ex._id) === exIdStr);
  const assessmentPassed = current.assessmentPassed || currentEx?.type === 'assessment' || allExercisesDone;
  const levelCompleted = wasCompleted || allExercisesDone || assessmentPassed;

  progressMap[lesson.slug] = {
    status: levelCompleted ? 'completed' : 'in_progress',
    completedExerciseIds,
    bestWPM: Math.max(current.bestWPM || 0, Math.round(metrics.wpm || 0)),
    bestAccuracy: Math.max(current.bestAccuracy || 0, Math.round(metrics.accuracy || 0)),
    assessmentPassed,
  };

  saveAcademyProgressMap(progressMap);
  saveGuestLessonCompletion(lesson.slug, metrics);

  return {
    newlyCompleted: !alreadyDone,
    levelCompleted: !wasCompleted && levelCompleted,
    progress: progressMap[lesson.slug],
  };
};
