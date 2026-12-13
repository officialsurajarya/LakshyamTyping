import mongoose from 'mongoose';

const weakKeySchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    errors: { type: Number, default: 0 },
    attempts: { type: Number, default: 0 },
  },
  { _id: false }
);

const errorBigramSchema = new mongoose.Schema(
  {
    bigram: { type: String, required: true },
    count: { type: Number, default: 0 },
  },
  { _id: false }
);

const typingResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    language: { type: String, enum: ['en', 'hi'], required: true, index: true },
    mode: {
      type: String,
      enum: ['lesson', 'practice', 'test', 'ai_drill', 'custom'],
      required: true,
    },
    practiceSubMode: { type: String, default: 'words' },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', default: null },
    exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', default: null },
    wpm: { type: Number, required: true, min: 0, max: 300 },
    rawWPM: { type: Number, default: 0, min: 0, max: 350 },
    netWPM: { type: Number, default: 0, min: 0, max: 300 },
    accuracy: { type: Number, required: true, min: 0, max: 100 },
    errorRate: { type: Number, default: 0, min: 0, max: 100 },
    consistency: { type: Number, default: 100, min: 0, max: 100 },
    completionPercentage: { type: Number, default: 100, min: 0, max: 100 },
    correctChars: { type: Number, required: true, min: 0 },
    incorrectChars: { type: Number, required: true, min: 0 },
    totalChars: { type: Number, required: true, min: 0 },
    durationSeconds: { type: Number, required: true, min: 1 },
    weakKeys: [weakKeySchema],
    errorBigrams: [errorBigramSchema],
    xpEarned: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

typingResultSchema.index({ userId: 1, createdAt: -1 });
typingResultSchema.index({ language: 1, wpm: -1 });
typingResultSchema.index({ createdAt: -1, wpm: -1 });

export default mongoose.model('TypingResult', typingResultSchema);
