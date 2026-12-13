import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { connectDB, disconnectDB } from '../config/db.js';
import Lesson from '../models/Lesson.js';
import Exercise from '../models/Exercise.js';
import Game from '../models/Game.js';
import Achievement from '../models/Achievement.js';
import DailyChallenge from '../models/DailyChallenge.js';
import PlatformSettings from '../models/PlatformSettings.js';
import User from '../models/User.js';
import { ENGLISH_LESSONS, HINDI_LESSONS } from './lessonsData.js';
import { GAMES_DATA, ACHIEVEMENTS_DATA, CHALLENGES_DATA } from './catalogData.js';

dotenv.config();

const graphemeSegmenter =
  typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter('en', { granularity: 'grapheme' })
    : null;

const countGraphemes = (str) =>
  graphemeSegmenter ? Array.from(graphemeSegmenter.segment(str)).length : Array.from(str).length;

const countKeySets = (words) => {
  if (!words.length) return 0;
  let sets = 0;
  let groupCount = 0;
  let tileCount = 0;
  words.forEach((word, i) => {
    const len = countGraphemes(word) + (i < words.length - 1 ? 1 : 0);
    if (groupCount > 0 && (groupCount >= 4 || tileCount + len > 32)) {
      sets += 1;
      groupCount = 0;
      tileCount = 0;
    }
    groupCount += 1;
    tileCount += len;
  });
  if (groupCount > 0) sets += 1;
  return sets;
};

const sliceIntoBuckets = (arr, count = 10) => {
  if (!arr.length) return Array.from({ length: count }, () => []);
  const buckets = [];
  for (let i = 0; i < count; i += 1) {
    const start = Math.floor((i * arr.length) / count);
    const end = Math.max(start + 1, Math.floor(((i + 1) * arr.length) / count));
    buckets.push(arr.slice(start, Math.min(arr.length, end)));
  }
  return buckets;
};

const buildStagePools = (ex, language) => {
  const rawContent = String(ex.content || '').trim();
  const baseWords = rawContent.split(/\s+/).filter(Boolean);
  const printableKeys = Array.isArray(ex.targetKeys)
    ? ex.targetKeys
        .map((k) => String(k).trim())
        .filter((k) => countGraphemes(k) === 1 && !/^\s$/.test(k))
    : [];

  // Sentences / assessments / accuracy & speed tests: keep natural word order across 10 progressive slices
  if (['sentences', 'speed_test', 'accuracy_test', 'assessment'].includes(ex.type)) {
    const clauses = rawContent
      .split(/(?<=[.;!?।])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const orderedClauses = clauses.length > 1 ? clauses : [rawContent];
    const shortestFirst = [...orderedClauses].sort(
      (a, b) => a.split(/\s+/).length - b.split(/\s+/).length
    );

    const pools = [];
    for (let i = 0; i < 10; i += 1) {
      if (i === 0) {
        pools.push(shortestFirst[0].split(/\s+/).filter(Boolean));
      } else if (i < 5) {
        const chunk = baseWords.slice(
          Math.floor(((i - 1) * baseWords.length) / 4),
          Math.max(4, Math.floor((i * baseWords.length) / 4))
        );
        pools.push(chunk.length ? chunk : baseWords);
      } else {
        const clause = orderedClauses[(i - 5) % orderedClauses.length];
        pools.push(i >= 8 ? baseWords : clause.split(/\s+/).filter(Boolean));
      }
    }
    return pools;
  }

  // Words drills: 10 progressive buckets from shortest to longest
  const uniqueWords = Array.from(new Set(baseWords));
  const sortedUnique = [...uniqueWords].sort((a, b) => countGraphemes(a) - countGraphemes(b));
  const wordBuckets = sliceIntoBuckets(sortedUnique, 10);

  const isPureLowerOrDigit =
    language === 'en' &&
    printableKeys.length >= 2 &&
    printableKeys.every((k) => /^[a-z0-9]$/.test(k));

  if (ex.type === 'guided' && isPureLowerOrDigit) {
    const s1 = printableKeys.slice(0, 6).map((k) => `${k}${k}${k}`);
    const s2 = printableKeys.slice(0, 6).map((k) => `${k}${k}`);

    const s3 = [];
    const s4 = [];
    const s5 = [];
    const s7 = [];
    const s9 = [];

    for (let i = 0; i < Math.min(printableKeys.length, 6); i += 1) {
      const a = printableKeys[i];
      const b = printableKeys[(i + 1) % printableKeys.length];
      const c = printableKeys[(i + 2) % printableKeys.length];
      const d = printableKeys[(i + 3) % printableKeys.length];
      s3.push(`${a}${b}`, `${b}${a}`);
      s4.push(`${a}${b}${a}`, `${b}${a}${b}`);
      s5.push(`${a}${b}${c}`, `${c}${b}${a}`);
      s7.push(`${a}${b}${c}${d}`, `${b}${c}${d}${a}`);
      s9.push(`${d}${c}${b}${a}`, `${a}${c}${b}${d}`);
    }

    return [
      Array.from(new Set([...s1, ...wordBuckets[0]])).filter(Boolean),
      Array.from(new Set([...s2, ...wordBuckets[1]])).filter(Boolean),
      Array.from(new Set([...s3, ...wordBuckets[2]])).filter(Boolean),
      Array.from(new Set([...s4, ...wordBuckets[3]])).filter(Boolean),
      Array.from(new Set([...s5, ...wordBuckets[4]])).filter(Boolean),
      Array.from(new Set([...wordBuckets[5], ...wordBuckets[4]])).filter(Boolean),
      Array.from(new Set([...s7, ...wordBuckets[6]])).filter(Boolean),
      Array.from(new Set([...wordBuckets[7], ...wordBuckets[8]])).filter(Boolean),
      Array.from(new Set([...s9, ...wordBuckets[8]])).filter(Boolean),
      Array.from(new Set([...wordBuckets[9], ...baseWords])).filter(Boolean),
    ];
  }

  return wordBuckets.map((b, i) => (b.length ? b : i === 9 ? baseWords : sortedUnique));
};

const normalizeExerciseContent = (ex, language, totalSets = 20) => {
  const baseWords = String(ex.content || '').trim().split(/\s+/).filter(Boolean);
  if (!baseWords.length) return ex.content;

  const pools = buildStagePools(ex, language);
  const SETS_PER_STAGE = 2;

  const out = [];
  let stageIdx = 0;
  let wordIdx = 0;

  while (countKeySets(out) < totalSets) {
    const currentSets = countKeySets(out);
    const nextStage = Math.min(pools.length - 1, Math.floor(currentSets / SETS_PER_STAGE));
    if (nextStage !== stageIdx) {
      stageIdx = nextStage;
      wordIdx = 0;
    }
    const pool = pools[stageIdx].length ? pools[stageIdx] : baseWords;
    out.push(pool[wordIdx % pool.length]);
    wordIdx += 1;
  }

  while (countKeySets(out) > totalSets && out.length > 1) {
    out.pop();
  }

  return out.join(' ');
};

/**
 * Idempotent database seeder: safe to run repeatedly without creating duplicates.
 */
export const seedDatabase = async ({ createDefaultAdmin = true } = {}) => {
  const allLessons = [...ENGLISH_LESSONS, ...HINDI_LESSONS];
  let lessonCount = 0;
  let exerciseCount = 0;

  for (const lData of allLessons) {
    const { exercises, ...lessonFields } = lData;
    const lesson = await Lesson.findOneAndUpdate(
      { slug: lessonFields.slug },
      { $set: lessonFields },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    lessonCount += 1;

    for (const ex of exercises) {
      const normalizedContent = normalizeExerciseContent(ex, lesson.language, 20);
      await Exercise.findOneAndUpdate(
        { lessonId: lesson._id, order: ex.order },
        {
          $set: {
            ...ex,
            content: normalizedContent,
            lessonId: lesson._id,
            language: lesson.language,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      exerciseCount += 1;
    }
  }

  for (const gData of GAMES_DATA) {
    await Game.findOneAndUpdate(
      { slug: gData.slug },
      { $set: gData },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  for (const aData of ACHIEVEMENTS_DATA) {
    await Achievement.findOneAndUpdate(
      { code: aData.code },
      { $set: aData },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  for (const cData of CHALLENGES_DATA) {
    await DailyChallenge.findOneAndUpdate(
      { code: cData.code },
      { $set: cData },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  await PlatformSettings.findOneAndUpdate(
    { key: 'default' },
    {
      $setOnInsert: {
        key: 'default',
        appName: 'Lakshyam Typing',
        tagline: 'Type Faster • Learn Better • Improve Together',
        defaultLanguage: 'en',
        maintenanceMode: false,
        allowRegistration: true,
        allowGuestMode: true,
        aiProvider: process.env.AI_PROVIDER || 'local',
        aiModel: process.env.AI_MODEL || 'rules-engine-v1',
      },
    },
    { upsert: true, new: true }
  );

  if (createDefaultAdmin) {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@typemaster.app';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        displayName: 'Lakshyam Typing Admin',
        username: 'admin',
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'Admin@TypeMaster2026!',
        role: 'admin',
        avatarColor: '#7C3AED',
      });
    }
  }

  return {
    lessons: lessonCount,
    exercises: exerciseCount,
    games: GAMES_DATA.length,
    achievements: ACHIEVEMENTS_DATA.length,
    challenges: CHALLENGES_DATA.length,
  };
};

// Allow standalone CLI execution: `node seeders/seed.js`
const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFile)) {
  (async () => {
    try {
      await connectDB();
      const summary = await seedDatabase();
      console.log('Lakshyam Typing database seeded successfully:', summary);
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Seeding failed:', err);
      process.exit(1);
    }
  })();
}
