/**
 * Standard Typing Metrics Calculation & Server-Side Verification
 *
 * Methodology:
 * - Standard WPM = (correctChars / 5) / elapsedMinutes
 * - Raw WPM = (totalChars / 5) / elapsedMinutes
 * - Net WPM = max(0, ((totalChars / 5) - incorrectChars) / elapsedMinutes)
 * - Accuracy = totalChars > 0 ? (correctChars / totalChars) * 100 : 100
 * - Error Rate = 100 - Accuracy
 */

export const calculateLevelFromXP = (totalXP = 0) => {
  const safeXP = Math.max(0, Number(totalXP) || 0);
  // Progressive leveling curve: level 1 starts at 0, +250 XP * level scaling
  return Math.floor(Math.sqrt(safeXP / 125)) + 1;
};

export const getXPForNextLevel = (level = 1) => {
  return level * level * 125;
};

export const computeVerifiedMetrics = ({
  correctChars = 0,
  incorrectChars = 0,
  durationSeconds = 1,
  consistency = 100,
  completionPercentage = 100,
}) => {
  const safeCorrect = Math.max(0, Math.round(Number(correctChars) || 0));
  const safeIncorrect = Math.max(0, Math.round(Number(incorrectChars) || 0));
  const totalChars = safeCorrect + safeIncorrect;
  const safeDuration = Math.max(1, Number(durationSeconds) || 1);
  const elapsedMinutes = safeDuration / 60;

  // Standard WPM formula: correctly typed characters / 5 / elapsed minutes
  const wpm = Math.min(250, Math.round((safeCorrect / 5 / elapsedMinutes) * 10) / 10);
  const rawWPM = Math.min(300, Math.round((totalChars / 5 / elapsedMinutes) * 10) / 10);
  const netWPM = Math.min(
    250,
    Math.max(0, Math.round(((totalChars / 5 - safeIncorrect) / elapsedMinutes) * 10) / 10)
  );
  const accuracy =
    totalChars > 0 ? Math.round((safeCorrect / totalChars) * 1000) / 10 : 100;
  const errorRate = Math.round((100 - accuracy) * 10) / 10;

  return {
    wpm,
    rawWPM,
    netWPM,
    accuracy,
    errorRate,
    correctChars: safeCorrect,
    incorrectChars: safeIncorrect,
    totalChars,
    durationSeconds: Math.round(safeDuration),
    consistency: Math.min(100, Math.max(0, Math.round(Number(consistency) || 100))),
    completionPercentage: Math.min(100, Math.max(0, Math.round(Number(completionPercentage) || 100))),
  };
};

export const getPeriodKeys = (date = new Date()) => {
  const utc = new Date(date);
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const day = String(utc.getUTCDate()).padStart(2, '0');
  const dailyKey = `${year}-${month}-${day}`;

  // ISO week number in UTC
  const temp = new Date(Date.UTC(year, utc.getUTCMonth(), utc.getUTCDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp - yearStart) / 86400000 + 1) / 7);
  const weeklyKey = `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;

  return { dailyKey, weeklyKey };
};

export const updateStreak = (user, now = new Date()) => {
  const todayStr = now.toISOString().slice(0, 10);
  const lastDate = user.stats.lastPracticeDate
    ? new Date(user.stats.lastPracticeDate).toISOString().slice(0, 10)
    : null;

  if (lastDate === todayStr) {
    return user.stats.currentStreak || 1;
  }

  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  if (lastDate === yesterdayStr) {
    user.stats.currentStreak = (user.stats.currentStreak || 0) + 1;
  } else {
    user.stats.currentStreak = 1;
  }

  if (user.stats.currentStreak > (user.stats.longestStreak || 0)) {
    user.stats.longestStreak = user.stats.currentStreak;
  }
  user.stats.lastPracticeDate = now;
  return user.stats.currentStreak;
};
