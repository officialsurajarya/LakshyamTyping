import TypingResult from '../models/TypingResult.js';
import UserProgress from '../models/UserProgress.js';

const KEYBOARD_ZONES = {
  home_row: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  top_row: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  bottom_row: ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
  number_row: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  hindi_matras: ['ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ै', 'ो', 'ौ', 'ं', '्', 'ृ'],
};

const EN_WORD_BANK = {
  a: ['adapt', 'alarm', 'atlas', 'active', 'arcade', 'alpha'],
  b: ['balance', 'bright', 'button', 'binary', 'bridge'],
  c: ['craft', 'clock', 'cloud', 'create', 'classic'],
  d: ['draft', 'daily', 'delta', 'direct', 'driven'],
  e: ['energy', 'effort', 'engine', 'excel', 'element'],
  f: ['focus', 'finger', 'fast', 'fluent', 'future'],
  g: ['grade', 'guide', 'global', 'growth', 'gentle'],
  h: ['habit', 'home', 'height', 'honor', 'horizon'],
  i: ['input', 'index', 'insight', 'ideal', 'impact'],
  j: ['jump', 'joint', 'journey', 'just', 'juggle'],
  k: ['key', 'keyboard', 'kind', 'kernel', 'keeper'],
  l: ['learn', 'level', 'logic', 'letter', 'launch'],
  m: ['master', 'motion', 'memory', 'metric', 'method'],
  n: ['ninja', 'network', 'native', 'normal', 'number'],
  o: ['orbit', 'output', 'order', 'option', 'origin'],
  p: ['practice', 'pace', 'pattern', 'perfect', 'power'],
  q: ['quick', 'quest', 'quality', 'quote', 'quarter'],
  r: ['rhythm', 'rapid', 'record', 'reach', 'result'],
  s: ['speed', 'steady', 'skill', 'sprint', 'signal'],
  t: ['typing', 'target', 'track', 'tempo', 'talent'],
  u: ['unique', 'update', 'upgrade', 'useful', 'unit'],
  v: ['vector', 'value', 'verify', 'velocity', 'vision'],
  w: ['words', 'winner', 'window', 'weekly', 'wisdom'],
  x: ['exact', 'extra', 'export', 'expert', 'matrix'],
  y: ['yield', 'yearly', 'yellow', 'young', 'sync'],
  z: ['zone', 'zero', 'zenith', 'zigzag', 'blaze'],
};

const HI_WORD_BANK = {
  vowels: ['अमर', 'आकाश', 'इमारत', 'ईश्वर', 'उन्नति', 'ऊर्जा', 'एकता', 'ऐतिहासिक', 'ओजस्वी', 'औषधि'],
  matras: ['किताब', 'दीपक', 'सुंदर', 'सूरज', 'मेहनत', 'सैनिक', 'कोशिश', 'गौरव', 'संकल्प', 'कृपया'],
  common: ['नमस्ते', 'भारत', 'शिक्षा', 'अभ्यास', 'सफलता', 'प्रगति', 'कंप्यूटर', 'कीबोर्ड', 'लेखन', 'गति', 'शुद्धता', 'नियमित'],
  sentences: [
    'नियमित अभ्यास से हिंदी टाइपिंग की गति और शुद्धता दोनों बढ़ती हैं।',
    'सही उंगली की स्थिति और एकाग्रता आपको तेज़ और सटीक टाइपिस्ट बनाती है।',
    'मात्राओं और संयुक्ताक्षरों का धैर्यपूर्वक अभ्यास करने से त्रुटियाँ कम होती हैं।',
  ],
};

const classifyZone = (key) => {
  const lower = String(key).toLowerCase();
  for (const [zone, keys] of Object.entries(KEYBOARD_ZONES)) {
    if (keys.includes(lower) || keys.includes(key)) return zone;
  }
  return 'symbols_other';
};

export const analyzeUserPerformance = async (userId, language = 'en') => {
  const [results, progress] = await Promise.all([
    TypingResult.find({ userId, language }).sort({ createdAt: -1 }).limit(30).lean(),
    UserProgress.find({ userId, language }).lean(),
  ]);

  if (!results.length) {
    return {
      language,
      sampleSize: 0,
      averageWPM: 0,
      averageAccuracy: 0,
      trend: 'new_learner',
      weakKeys: [],
      weakZones: [],
      errorBigrams: [],
      adaptiveDifficulty: {
        level: 'beginner',
        targetWPM: language === 'hi' ? 15 : 22,
        targetAccuracy: 92,
        recommendedDurationSeconds: 60,
        wordComplexity: 'simple',
      },
      recommendations: [
        language === 'hi'
          ? 'हिंदी टाइपिंग अकादमी के लेवल 1 से शुरू करें और स्वर व व्यंजन का अभ्यास करें।'
          : 'Start with Level 1 (Home Row Fundamentals) to establish accurate finger placement.',
        language === 'hi'
          ? 'अपने ऑपरेटिंग सिस्टम में हिंदी InScript या फोनेटिक कीबोर्ड सक्षम करें।'
          : 'Practice for 5 minutes daily focusing on accuracy above 92% before pushing speed.',
      ],
      summary:
        language === 'hi'
          ? 'अभी तक पर्याप्त अभ्यास डेटा नहीं है। पहला अभ्यास पूरा करें ताकि AI आपकी कमजोर कुंजियों का विश्लेषण कर सके।'
          : 'Complete your first typing session to unlock personalized weak-key and rhythm analysis.',
      provider: 'local-rules-engine',
    };
  }

  const avgWPM =
    Math.round((results.reduce((s, r) => s + r.wpm, 0) / results.length) * 10) / 10;
  const avgAccuracy =
    Math.round((results.reduce((s, r) => s + r.accuracy, 0) / results.length) * 10) / 10;

  // Aggregate weak keys
  const keyMap = new Map();
  const bigramMap = new Map();
  const zoneErrors = {};

  for (const r of results) {
    for (const wk of r.weakKeys || []) {
      const k = wk.key;
      const cur = keyMap.get(k) || { key: k, errors: 0, attempts: 0 };
      cur.errors += wk.errors || 0;
      cur.attempts += wk.attempts || wk.errors || 1;
      keyMap.set(k, cur);

      const zone = classifyZone(k);
      zoneErrors[zone] = (zoneErrors[zone] || 0) + (wk.errors || 0);
    }
    for (const bg of r.errorBigrams || []) {
      bigramMap.set(bg.bigram, (bigramMap.get(bg.bigram) || 0) + (bg.count || 1));
    }
  }

  const weakKeys = Array.from(keyMap.values())
    .map((item) => ({
      ...item,
      errorRate: Math.round((item.errors / Math.max(1, item.attempts)) * 100),
      zone: classifyZone(item.key),
    }))
    .sort((a, b) => b.errors - a.errors)
    .slice(0, 8);

  const weakZones = Object.entries(zoneErrors)
    .map(([zone, errors]) => ({ zone, errors }))
    .sort((a, b) => b.errors - a.errors);

  const errorBigrams = Array.from(bigramMap.entries())
    .map(([bigram, count]) => ({ bigram, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Speed vs accuracy pattern
  const recentFive = results.slice(0, 5);
  const olderFive = results.slice(5, 10);
  const recentAvgWPM = recentFive.reduce((s, r) => s + r.wpm, 0) / recentFive.length;
  const olderAvgWPM = olderFive.length
    ? olderFive.reduce((s, r) => s + r.wpm, 0) / olderFive.length
    : recentAvgWPM;

  let trend = 'steady';
  if (recentAvgWPM > olderAvgWPM + 2) trend = 'improving';
  else if (recentAvgWPM < olderAvgWPM - 2) trend = 'needs_focus';

  // Adaptive difficulty calculation
  let level = 'beginner';
  let wordComplexity = 'simple';
  let recommendedDurationSeconds = 60;
  if (avgWPM >= 55 && avgAccuracy >= 95) {
    level = 'advanced';
    wordComplexity = 'complex';
    recommendedDurationSeconds = 180;
  } else if (avgWPM >= 30 && avgAccuracy >= 90) {
    level = 'intermediate';
    wordComplexity = 'moderate';
    recommendedDurationSeconds = 120;
  }

  const adaptiveDifficulty = {
    level,
    targetWPM: Math.round(avgWPM + (avgAccuracy >= 94 ? 5 : 2)),
    targetAccuracy: Math.min(99, Math.max(92, Math.round(avgAccuracy + 1))),
    recommendedDurationSeconds,
    wordComplexity,
  };

  // Language-aware recommendations grounded strictly in actual user data
  const recommendations = [];
  if (avgAccuracy < 92) {
    recommendations.push(
      language === 'hi'
        ? `आपकी औसत शुद्धता ${avgAccuracy}% है। गति बढ़ाने से पहले 94%+ शुद्धता पर ध्यान दें।`
        : `Your average accuracy is ${avgAccuracy}%. Slow down slightly to build muscle memory above 94% accuracy.`
    );
  } else {
    recommendations.push(
      language === 'hi'
        ? `शानदार शुद्धता (${avgAccuracy}%)! अब अपनी गति को ${adaptiveDifficulty.targetWPM} WPM तक ले जाने का अभ्यास करें।`
        : `Strong accuracy (${avgAccuracy}%). Push your rhythm toward ${adaptiveDifficulty.targetWPM} WPM with timed sprints.`
    );
  }

  if (weakKeys.length > 0) {
    const topKeys = weakKeys.slice(0, 4).map((w) => `"${w.key}"`).join(', ');
    recommendations.push(
      language === 'hi'
        ? `इन अक्षरों/मात्राओं पर विशेष ध्यान दें: ${topKeys}।`
        : `Focus on your most frequently mistyped keys: ${topKeys}.`
    );
  }

  if (weakZones.length > 0) {
    const topZone = weakZones[0].zone.replace('_', ' ');
    recommendations.push(
      language === 'hi'
        ? topZone === 'hindi matras'
          ? 'हिंदी मात्राओं (ा, ि, ी, ु, ू, े, ै) के लिए 5 मिनट का लक्षित अभ्यास करें।'
          : `अपने ${topZone} क्षेत्र की उंगलियों की स्थिति सुधारने के लिए अभ्यास करें।`
        : `Practice the ${topZone} for 5 minutes to eliminate recurring reach errors.`
    );
  }

  const completedCount = progress.filter((p) => p.status === 'completed').length;
  if (completedCount < 10) {
    recommendations.push(
      language === 'hi'
        ? `आपने ${completedCount}/10 हिंदी लेवल पूरे किए हैं। अगला लेवल अनलॉक करने के लिए अकादमी जारी रखें।`
        : `You have completed ${completedCount}/10 lessons. Continue Level ${Math.min(10, completedCount + 1)} in the Typing Academy.`
    );
  }

  // Optional external AI summary enrichment (only when configured on server)
  let externalSummary = null;
  const provider = (process.env.AI_PROVIDER || 'local').toLowerCase();
  if (provider !== 'local' && process.env.AI_API_KEY) {
    externalSummary = await tryExternalAISummary({
      provider,
      apiKey: process.env.AI_API_KEY,
      model: process.env.AI_MODEL,
      language,
      avgWPM,
      avgAccuracy,
      weakKeys: weakKeys.slice(0, 5).map((w) => w.key),
    });
  }

  const fallbackSummary =
    language === 'hi'
      ? `पिछले ${results.length} सत्रों में आपकी औसत गति ${avgWPM} WPM और शुद्धता ${avgAccuracy}% रही। अगला लक्ष्य: ${adaptiveDifficulty.targetWPM} WPM और ${adaptiveDifficulty.targetAccuracy}% शुद्धता।`
      : `Across your last ${results.length} sessions, you averaged ${avgWPM} WPM at ${avgAccuracy}% accuracy (${trend}). Next goal: ${adaptiveDifficulty.targetWPM} WPM with ${adaptiveDifficulty.targetAccuracy}% accuracy.`;

  return {
    language,
    sampleSize: results.length,
    averageWPM: avgWPM,
    averageAccuracy: avgAccuracy,
    trend,
    weakKeys,
    weakZones,
    errorBigrams,
    adaptiveDifficulty,
    recommendations,
    summary: externalSummary || fallbackSummary,
    provider: externalSummary ? provider : 'local-rules-engine',
  };
};

export const generatePersonalizedExercise = async (userId, options = {}) => {
  const language = options.language === 'hi' ? 'hi' : 'en';
  const analysis = await analyzeUserPerformance(userId, language);
  const weakKeys = (options.weakKeys && options.weakKeys.length
    ? options.weakKeys
    : analysis.weakKeys.map((w) => w.key)
  ).slice(0, 6);

  if (language === 'hi') {
    const pool = [...HI_WORD_BANK.common, ...HI_WORD_BANK.matras, ...HI_WORD_BANK.vowels];
    const matching = weakKeys.length
      ? pool.filter((w) => weakKeys.some((k) => w.includes(k)))
      : [];
    const selectedWords = [...matching, ...HI_WORD_BANK.matras, ...HI_WORD_BANK.common].slice(0, 18);
    const text =
      analysis.adaptiveDifficulty.level === 'advanced'
        ? `${selectedWords.slice(0, 10).join(' ')}। ${HI_WORD_BANK.sentences[0]} ${HI_WORD_BANK.sentences[2]}`
        : selectedWords.join(' ');

    return {
      title: weakKeys.length
        ? `AI लक्षित हिंदी अभ्यास (${weakKeys.slice(0, 4).join(', ')})`
        : 'AI अनुकूली हिंदी अभ्यास',
      language: 'hi',
      difficulty: analysis.adaptiveDifficulty.level,
      targetWPM: analysis.adaptiveDifficulty.targetWPM,
      targetAccuracy: analysis.adaptiveDifficulty.targetAccuracy,
      durationSeconds: analysis.adaptiveDifficulty.recommendedDurationSeconds,
      focusKeys: weakKeys,
      content: text,
      rationale: analysis.recommendations[0],
    };
  }

  // English personalized word/sentence drill targeting weak keys
  const words = [];
  for (const key of weakKeys) {
    const lower = String(key).toLowerCase();
    if (EN_WORD_BANK[lower]) {
      words.push(...EN_WORD_BANK[lower].slice(0, 4));
    }
  }

  const defaults = [
    'steady', 'rhythm', 'typing', 'focus', 'accuracy', 'finger',
    'balance', 'practice', 'fluent', 'keyboard', 'progress', 'speed',
    'master', 'precision', 'clarity', 'momentum', 'skill', 'growth',
  ];

  while (words.length < 24) {
    words.push(defaults[words.length % defaults.length]);
  }

  // Interleave for natural typing rhythm
  const drillText = words.slice(0, analysis.adaptiveDifficulty.level === 'advanced' ? 30 : 22).join(' ');

  return {
    title: weakKeys.length
      ? `AI Weak-Key Drill (${weakKeys.slice(0, 4).join(', ').toUpperCase()})`
      : `AI Adaptive ${analysis.adaptiveDifficulty.level.toUpperCase()} Drill`,
    language: 'en',
    difficulty: analysis.adaptiveDifficulty.level,
    targetWPM: analysis.adaptiveDifficulty.targetWPM,
    targetAccuracy: analysis.adaptiveDifficulty.targetAccuracy,
    durationSeconds: analysis.adaptiveDifficulty.recommendedDurationSeconds,
    focusKeys: weakKeys,
    content: drillText,
    rationale: analysis.recommendations[0],
  };
};

async function tryExternalAISummary({ provider, apiKey, model, language, avgWPM, avgAccuracy, weakKeys }) {
  try {
    const prompt = `You are a concise typing coach. Based ONLY on these real metrics: language=${language}, average WPM=${avgWPM}, average accuracy=${avgAccuracy}%, weak keys=${weakKeys.join(', ') || 'none'}. Write a 2-sentence encouraging coaching summary and next step. Do not invent any statistics.`;

    if (provider === 'openai') {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model || 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 120,
        }),
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      return data?.choices?.[0]?.message?.content?.trim() || null;
    }

    if (provider === 'gemini') {
      const geminiModel = model || 'gemini-2.0-flash';
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (!resp.ok) return null;
      const data = await resp.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    }
  } catch {
    return null;
  }
  return null;
}
