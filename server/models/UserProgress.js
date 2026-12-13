import mongoose from 'mongoose';

const userProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    levelNumber: { type: Number, required: true },
    language: { type: String, enum: ['en', 'hi'], required: true },
    status: {
      type: String,
      enum: ['locked', 'in_progress', 'completed'],
      default: 'in_progress',
    },
    completedExerciseIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' }],
    bestWPM: { type: Number, default: 0 },
    bestAccuracy: { type: Number, default: 0 },
    attempts: { type: Number, default: 0 },
    assessmentPassed: { type: Boolean, default: false },
    xpAwarded: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
userProgressSchema.index({ userId: 1, language: 1, status: 1 });

export default mongoose.model('UserProgress', userProgressSchema);
