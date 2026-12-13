import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'award' },
    category: {
      type: String,
      enum: ['speed', 'accuracy', 'streak', 'lessons', 'games', 'bilingual', 'milestone'],
      default: 'milestone',
    },
    conditionType: {
      type: String,
      enum: [
        'lessons_completed',
        'wpm_reached',
        'accuracy_reached',
        'streak_days',
        'games_played',
        'unique_games_played',
        'hindi_wpm',
        'english_wpm',
        'hindi_lessons',
        'english_lessons',
      ],
      required: true,
    },
    threshold: { type: Number, required: true },
    language: { type: String, enum: ['all', 'en', 'hi'], default: 'all' },
    xpReward: { type: Number, default: 75 },
    unlockTheme: { type: String, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Achievement', achievementSchema);
