const GUEST_KEY = 'tm_guest_progress_v1';

const defaultGuestState = () => ({
  typingResults: [],
  gameResults: [],
  completedLessons: [],
  weakKeys: {},
});

export const loadGuestData = () => {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return defaultGuestState();
    return { ...defaultGuestState(), ...JSON.parse(raw) };
  } catch {
    return defaultGuestState();
  }
};

export const saveGuestTypingResult = (result) => {
  const data = loadGuestData();
  data.typingResults.unshift({
    ...result,
    createdAt: new Date().toISOString(),
  });
  data.typingResults = data.typingResults.slice(0, 30);

  for (const wk of result.weakKeys || []) {
    const cur = data.weakKeys[wk.key] || { key: wk.key, errors: 0, attempts: 0 };
    cur.errors += wk.errors || 0;
    cur.attempts += wk.attempts || 1;
    data.weakKeys[wk.key] = cur;
  }

  localStorage.setItem(GUEST_KEY, JSON.stringify(data));
  return data;
};

export const saveGuestGameResult = (result) => {
  const data = loadGuestData();
  data.gameResults.unshift({
    ...result,
    createdAt: new Date().toISOString(),
  });
  data.gameResults = data.gameResults.slice(0, 30);
  localStorage.setItem(GUEST_KEY, JSON.stringify(data));
  return data;
};

export const saveGuestLessonCompletion = (lessonSlug, metrics) => {
  const data = loadGuestData();
  if (!data.completedLessons.includes(lessonSlug)) {
    data.completedLessons.push(lessonSlug);
  }
  data.typingResults.unshift({
    ...metrics,
    mode: 'lesson',
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem(GUEST_KEY, JSON.stringify(data));
  return data;
};

export const clearGuestData = () => {
  localStorage.removeItem(GUEST_KEY);
};

export const getGuestSummary = () => {
  const data = loadGuestData();
  const tr = data.typingResults;
  const bestWPM = tr.length ? Math.max(...tr.map((r) => r.wpm || 0)) : 0;
  const avgAcc = tr.length
    ? Math.round((tr.reduce((s, r) => s + (r.accuracy || 0), 0) / tr.length) * 10) / 10
    : 0;
  const totalSeconds = tr.reduce((s, r) => s + (r.durationSeconds || 0), 0);
  const enBest = Math.max(0, ...tr.filter((r) => r.language !== 'hi').map((r) => r.wpm || 0));
  const hiBest = Math.max(0, ...tr.filter((r) => r.language === 'hi').map((r) => r.wpm || 0));

  return {
    totalTests: tr.length,
    bestWPM,
    currentWPM: tr[0]?.wpm || 0,
    averageAccuracy: avgAcc,
    totalPracticeSeconds: totalSeconds,
    gamesPlayed: data.gameResults.length,
    lessonsCompleted: data.completedLessons.length,
    bestEnglishWPM: enBest,
    bestHindiWPM: hiBest,
    recentResults: tr.slice(0, 8),
    hasEligibleImport: tr.length > 0,
  };
};
