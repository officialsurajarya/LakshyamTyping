import mongoose from 'mongoose';

const fingerGuidanceSchema = new mongoose.Schema(
  {
    finger: { type: String, required: true },
    keys: [{ type: String }],
    tip: { type: String, required: true },
  },
  { _id: false }
);

const lessonSchema = new mongoose.Schema(
  {
    levelNumber: { type: Number, required: true, min: 1, max: 50 },
    slug: { type: String, required: true, unique: true, trim: true },
    language: { type: String, enum: ['en', 'hi'], required: true, index: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    description: { type: String, required: true },
    objectives: [{ type: String }],
    instructions: [{ type: String }],
    targetKeys: [{ type: String }],
    fingerGuidance: [fingerGuidanceSchema],
    relatedGameSlugs: [{ type: String }],
    unlockRequirement: {
      previousLevel: { type: Number, default: 0 },
      minAccuracy: { type: Number, default: 80 },
      minWPM: { type: Number, default: 10 },
    },
    xpReward: { type: Number, default: 100 },
    estimatedMinutes: { type: Number, default: 15 },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, required: true },
  },
  { timestamps: true }
);

lessonSchema.index({ language: 1, levelNumber: 1 }, { unique: true });

export default mongoose.model('Lesson', lessonSchema);
