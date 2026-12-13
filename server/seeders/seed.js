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
      await Exercise.findOneAndUpdate(
        { lessonId: lesson._id, order: ex.order },
        {
          $set: {
            ...ex,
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
        appName: 'TypeMaster',
        tagline: 'Learn Typing. Play Games. Become Faster.',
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
        displayName: 'TypeMaster Admin',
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
      console.log('TypeMaster database seeded successfully:', summary);
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Seeding failed:', err);
      process.exit(1);
    }
  })();
}
