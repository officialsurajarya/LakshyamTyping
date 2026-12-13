import mongoose from 'mongoose';

const userChallengeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    challengeId: { type: mongoose.Schema.Types.ObjectId, ref: 'DailyChallenge', required: true },
    periodKey: { type: String, required: true },
    progress: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    xpClaimed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userChallengeSchema.index({ userId: 1, challengeId: 1, periodKey: 1 }, { unique: true });

export default mongoose.model('UserChallenge', userChallengeSchema);
