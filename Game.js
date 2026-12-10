import mongoose from 'mongoose';

const gameSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    number: { type: Number, required: true, min: 1, max: 50 },
    name: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true },
    instructions: [{ type: String }],
    category: {
      type: String,
      enum: ['fundamentals', 'arcade', 'speed', 'accuracy', 'numbers', 'survival'],
      default: 'arcade',
    },
    supportedLanguages: [{ type: String, enum: ['en', 'hi'] }],
    lessonLevel: { type: Number, default: 1 },
    difficulties: {
      easy: { speed: Number, duration: Number, xpMultiplier: Number },
      medium: { speed: Number, duration: Number, xpMultiplier: Number },
      hard: { speed: Number, duration: Number, xpMultiplier: Number },
    },
    baseXP: { type: Number, default: 50 },
    isEnabled: { type: Boolean, default: true },
    isGuestAllowed: { type: Boolean, default: true },
    accentColor: { type: String, default: '#2563EB' },
  },
  { timestamps: true }
);

export default mongoose.model('Game', gameSchema);
