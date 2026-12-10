import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema(
  {
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true, index: true },
    language: { type: String, enum: ['en', 'hi'], required: true, index: true },
    order: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['guided', 'words', 'sentences', 'speed_test', 'accuracy_test', 'assessment'],
      default: 'guided',
    },
    instructions: { type: String, default: '' },
    targetKeys: [{ type: String }],
    content: { type: String, required: true },
    minWPM: { type: Number, default: 10 },
    minAccuracy: { type: Number, default: 85 },
    timeLimitSeconds: { type: Number, default: 120 },
    xpReward: { type: Number, default: 30 },
  },
  { timestamps: true }
);

exerciseSchema.index({ lessonId: 1, order: 1 });

export default mongoose.model('Exercise', exerciseSchema);
