import mongoose from 'mongoose';

const dailyChallengeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: { type: String, enum: ['daily', 'weekly'], default: 'daily', index: true },
    metric: {
      type: String,
      enum: [
        'lessons_completed',
        'practice_minutes',
        'accuracy_target',
        'wpm_target',
        'games_played',
        'hindi_exercise',
        'english_exercise',
      ],
      required: true,
    },
    targetValue: { type: Number, required: true, min: 1 },
    language: { type: String, enum: ['all', 'en', 'hi'], default: 'all' },
    xpReward: { type: Number, default: 60 },
    isActive: { type: Boolean, default: true },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('DailyChallenge', dailyChallengeSchema);
