import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    certificateId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recipientName: { type: String, required: true },
    type: {
      type: String,
      enum: ['all_lessons', 'english_academy', 'hindi_academy', 'wpm_milestone'],
      required: true,
    },
    title: { type: String, required: true },
    achievementText: { type: String, required: true },
    language: { type: String, enum: ['en', 'hi', 'bilingual'], default: 'en' },
    verifiedWPM: { type: Number, required: true },
    verifiedAccuracy: { type: Number, required: true },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

certificateSchema.index({ userId: 1, type: 1 }, { unique: true });

export default mongoose.model('Certificate', certificateSchema);
