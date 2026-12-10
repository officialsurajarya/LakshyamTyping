import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'lesson_completed',
        'typing_test',
        'game_played',
        'achievement_unlocked',
        'challenge_completed',
        'certificate_earned',
        'ai_drill',
      ],
      required: true,
    },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    language: { type: String, enum: ['en', 'hi', 'all'], default: 'en' },
    wpm: { type: Number, default: null },
    accuracy: { type: Number, default: null },
    xpEarned: { type: Number, default: 0 },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

activitySchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('Activity', activitySchema);
