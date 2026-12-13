import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: [true, 'Display name is required'],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
      match: [/^[a-z0-9_.-]+$/, 'Username may only contain letters, numbers, underscores, dots, and hyphens'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [
        function isPasswordRequired() {
          return this.authProvider !== 'google';
        },
        'Password is required',
      ],
      minlength: 6,
      select: false,
    },
    googleId: {
      type: String,
      sparse: true,
      index: true,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    avatarColor: {
      type: String,
      default: '#2563EB',
    },
    bio: {
      type: String,
      default: '',
      maxlength: 250,
    },
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'ocean', 'forest', 'midnight'], default: 'light' },
      preferredLanguage: { type: String, enum: ['en', 'hi'], default: 'en' },
      typingLanguage: { type: String, enum: ['en', 'hi'], default: 'en' },
      keyboardLayout: { type: String, enum: ['qwerty', 'inscript', 'phonetic'], default: 'qwerty' },
      soundEnabled: { type: Boolean, default: true },
      dailyGoalMinutes: { type: Number, default: 15, min: 5, max: 180 },
      notificationsEnabled: { type: Boolean, default: true },
      showKeyboard: { type: Boolean, default: true },
    },
    stats: {
      totalXP: { type: Number, default: 0, index: true },
      level: { type: Number, default: 1 },
      bestWPM: { type: Number, default: 0, index: true },
      bestEnglishWPM: { type: Number, default: 0 },
      bestHindiWPM: { type: Number, default: 0 },
      averageAccuracy: { type: Number, default: 0 },
      totalPracticeSeconds: { type: Number, default: 0 },
      totalTests: { type: Number, default: 0 },
      lessonsCompleted: { type: Number, default: 0 },
      gamesPlayed: { type: Number, default: 0 },
      currentStreak: { type: Number, default: 0 },
      longestStreak: { type: Number, default: 0 },
      lastPracticeDate: { type: Date, default: null },
    },
    unlockedThemes: {
      type: [String],
      default: ['light', 'dark'],
    },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.index({ 'stats.bestWPM': -1, 'stats.totalXP': -1 });
userSchema.index({ role: 1, isSuspended: 1 });

userSchema.pre('save', async function hashPassword(next) {
  if (!this.password || !this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
};

export default mongoose.model('User', userSchema);
