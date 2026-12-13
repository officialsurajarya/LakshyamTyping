import mongoose from 'mongoose';

const platformSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    appName: { type: String, default: 'Lakshyam Typing' },
    tagline: { type: String, default: 'Type Faster • Learn Better • Improve Together' },
    defaultLanguage: { type: String, enum: ['en', 'hi'], default: 'en' },
    maintenanceMode: { type: Boolean, default: false },
    allowRegistration: { type: Boolean, default: true },
    allowGuestMode: { type: Boolean, default: true },
    aiProvider: { type: String, enum: ['local', 'openai', 'gemini'], default: 'local' },
    aiModel: { type: String, default: 'rules-engine-v1' },
    announcementBanner: { type: String, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('PlatformSettings', platformSettingsSchema);
