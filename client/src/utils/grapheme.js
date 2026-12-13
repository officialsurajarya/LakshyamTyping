/**
 * Unicode & Devanagari Grapheme-Aware Processing + Standard WPM Calculation
 *
 * WPM Formula:
 *   WPM = (correctlyTypedCharacters / 5) / elapsedMinutes
 *   Raw WPM = (totalTypedCharacters / 5) / elapsedMinutes
 *   Net WPM = max(0, ((totalTypedCharacters / 5) - incorrectCharacters) / elapsedMinutes)
 *   Accuracy = totalTyped > 0 ? (correct / totalTyped) * 100 : 100
 *   Error Rate = 100 - Accuracy
 */

export const splitGraphemes = (text = '') => {
  const normalized = String(text).normalize('NFC');
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('hi', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(normalized), (s) => s.segment);
  }
  // Fallback preserving Devanagari combining matras/halant
  const clusters = [];
  const chars = Array.from(normalized);
  const combiningRegex = /[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962-\u0963\u200C\u200D]/;
  for (const ch of chars) {
    if (clusters.length > 0 && combiningRegex.test(ch)) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
};

export const compareUnicodeInput = (targetText, typedText) => {
  const targetGraphemes = splitGraphemes(targetText);
  const typedGraphemes = splitGraphemes(typedText);

  let correct = 0;
  let incorrect = 0;
  const statuses = targetGraphemes.map((g, idx) => {
    if (idx < typedGraphemes.length) {
      const isMatch = typedGraphemes[idx] === g;
      if (isMatch) correct += 1;
      else incorrect += 1;
      return { char: g, status: isMatch ? 'correct' : 'incorrect', typed: typedGraphemes[idx] };
    }
    if (idx === typedGraphemes.length) {
      return { char: g, status: 'current', typed: null };
    }
    return { char: g, status: 'pending', typed: null };
  });

  return {
    statuses,
    targetGraphemes,
    typedGraphemes,
    correctChars: correct,
    incorrectChars: incorrect,
    totalTyped: typedGraphemes.length,
    completionPercentage:
      targetGraphemes.length > 0
        ? Math.min(100, Math.round((typedGraphemes.length / targetGraphemes.length) * 100))
        : 0,
  };
};

export const calculateTypingMetrics = ({
  correctChars = 0,
  incorrectChars = 0,
  elapsedSeconds = 1,
  wpmSamples = [],
  completionPercentage = 0,
}) => {
  const safeSeconds = Math.max(1, elapsedSeconds);
  const minutes = safeSeconds / 60;
  const totalTyped = correctChars + incorrectChars;

  const wpm = Math.round((correctChars / 5 / minutes) * 10) / 10;
  const rawWPM = Math.round((totalTyped / 5 / minutes) * 10) / 10;
  const netWPM = Math.max(0, Math.round(((totalTyped / 5 - incorrectChars) / minutes) * 10) / 10);
  const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 1000) / 10 : 100;
  const errorRate = Math.round((100 - accuracy) * 10) / 10;

  let consistency = 100;
  if (wpmSamples.length >= 2) {
    const mean = wpmSamples.reduce((s, v) => s + v, 0) / wpmSamples.length;
    if (mean > 0) {
      const variance =
        wpmSamples.reduce((s, v) => s + (v - mean) ** 2, 0) / wpmSamples.length;
      const cv = Math.sqrt(variance) / mean;
      consistency = Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
    }
  }

  return {
    wpm,
    rawWPM,
    netWPM,
    accuracy,
    errorRate,
    consistency,
    correctChars,
    incorrectChars,
    totalChars: totalTyped,
    durationSeconds: Math.round(safeSeconds),
    completionPercentage,
  };
};
