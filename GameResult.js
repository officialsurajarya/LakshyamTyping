import mongoose from 'mongoose';

const gameResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    gameId: { type: mongoose.Schema.Types.ObjectId, ref: 'Game', default: null },
    gameSlug: { type: String, required: true, index: true },
    language: { type: String, enum: ['en', 'hi'], default: 'en' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    score: { type: Number, required: true, min: 0 },
    wpm: { type: Number, default: 0, min: 0, max: 300 },
    accuracy: { type: Number, default: 100, min: 0, max: 100 },
    levelReached: { type: Number, default: 1 },
    durationSeconds: { type: Number, default: 60 },
    xpEarned: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

gameResultSchema.index({ gameSlug: 1, score: -1 });
gameResultSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('GameResult', gameResultSchema);
