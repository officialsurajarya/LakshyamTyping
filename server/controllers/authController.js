import crypto from 'crypto';
import User from '../models/User.js';
import TypingResult from '../models/TypingResult.js';
import PlatformSettings from '../models/PlatformSettings.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';
import { calculateLevelFromXP, computeVerifiedMetrics, updateStreak } from '../utils/metrics.js';
import { evaluateAndUnlockAchievements } from '../services/gamificationService.js';

export const register = async (req, res, next) => {
  try {
    const settings = await PlatformSettings.findOne({ key: 'default' }).lean();
    if (settings && settings.allowRegistration === false) {
      return res.status(403).json({
        success: false,
        message: 'New user registration is currently disabled by the administrator.',
      });
    }

    const { displayName, username, email, password, preferredLanguage } = req.body;

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: existing.email === email.toLowerCase() ? 'Email is already registered.' : 'Username is already taken.',
      });
    }

    const palette = ['#2563EB', '#7C3AED', '#16A34A', '#F59E0B', '#0EA5E9', '#EC4899'];
    const avatarColor = palette[Math.floor(Math.random() * palette.length)];

    const user = await User.create({
      displayName: displayName.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password,
      avatarColor,
      preferences: {
        preferredLanguage: preferredLanguage === 'hi' ? 'hi' : 'en',
        typingLanguage: preferredLanguage === 'hi' ? 'hi' : 'en',
      },
    });

    const token = signToken(user._id, user.role);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { identifier, email, password } = req.body;
    const lookup = (identifier || email || '').trim().toLowerCase();

    const user = await User.findOne({
      $or: [{ email: lookup }, { username: lookup }],
    }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email/username or password.',
      });
    }

    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact support.',
      });
    }

    const token = signToken(user._id, user.role);
    setAuthCookie(res, token);

    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const logout = async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out successfully.' });
};

export const googleLogin = async (req, res, next) => {
  try {
    const { credential } = req.body;
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ success: false, message: 'Google credential token is required.' });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!verifyRes.ok) {
      return res.status(401).json({ success: false, message: 'Invalid or expired Google token.' });
    }

    const payload = await verifyRes.json();
    const desktopClientId =
      process.env.GOOGLE_DESKTOP_CLIENT_ID ||
      '45274204252-r4r8946v1mji4j8b8ajeqdasscgubip2.apps.googleusercontent.com';
    const allowedAudiences = [
      ...(process.env.GOOGLE_CLIENT_ID || '').split(','),
      ...desktopClientId.split(','),
    ]
      .map((s) => s.trim())
      .filter(Boolean);
    if (
      (process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_DESKTOP_CLIENT_ID) &&
      !allowedAudiences.includes(payload.aud)
    ) {
      return res.status(401).json({ success: false, message: 'Google token audience mismatch.' });
    }
    if (!payload.email || (payload.email_verified !== 'true' && payload.email_verified !== true)) {
      return res.status(401).json({ success: false, message: 'Google email is not verified.' });
    }

    const email = payload.email.trim().toLowerCase();
    const googleId = payload.sub;

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (user) {
      if (user.isSuspended) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been suspended. Please contact support.',
        });
      }
      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      }
    } else {
      const settings = await PlatformSettings.findOne({ key: 'default' }).lean();
      if (settings && settings.allowRegistration === false) {
        return res.status(403).json({
          success: false,
          message: 'New user registration is currently disabled by the administrator.',
        });
      }

      const baseRaw = email
        .split('@')[0]
        .toLowerCase()
        .replace(/[^a-z0-9_.-]/g, '')
        .slice(0, 20);
      const baseUsername = baseRaw.length >= 3 ? baseRaw : `user_${baseRaw || 'tm'}`;
      let candidate = baseUsername;
      while (await User.findOne({ username: candidate }).lean()) {
        candidate = `${baseUsername.slice(0, 22)}_${crypto.randomBytes(2).toString('hex')}`;
      }

      const palette = ['#2563EB', '#7C3AED', '#16A34A', '#F59E0B', '#0EA5E9', '#EC4899'];
      const avatarColor = palette[Math.floor(Math.random() * palette.length)];

      user = await User.create({
        displayName: (payload.name || candidate).trim().slice(0, 60),
        username: candidate,
        email,
        googleId,
        authProvider: 'google',
        avatarColor,
      });
    }

    const token = signToken(user._id, user.role);
    setAuthCookie(res, token);

    res.json({
      success: true,
      message: 'Signed in with Google successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+resetPasswordToken +resetPasswordExpires'
    );

    if (!user) {
      // Do not reveal whether account exists
      return res.json({
        success: true,
        message: 'If an account with that email exists, a password reset token has been generated.',
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: 'Password reset token generated (valid for 30 minutes).',
      // Returned in non-production environments so developers/tests can complete reset without SMTP
      ...(process.env.NODE_ENV !== 'production' && { resetToken: rawToken }),
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password +resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or has expired.',
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password has been reset successfully. You may now log in.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Safely imports eligible local guest practice sessions into a registered account.
 * Caps imported sessions to prevent XP/leaderboard abuse.
 */
export const importGuestProgress = async (req, res, next) => {
  try {
    const { typingResults = [] } = req.body;
    const eligible = Array.isArray(typingResults) ? typingResults.slice(0, 15) : [];

    let importedCount = 0;
    let totalImportedXP = 0;

    for (const item of eligible) {
      const metrics = computeVerifiedMetrics({
        correctChars: item.correctChars,
        incorrectChars: item.incorrectChars,
        durationSeconds: item.durationSeconds,
        consistency: item.consistency,
        completionPercentage: item.completionPercentage,
      });

      if (metrics.totalChars < 10) continue;

      const xpEarned = Math.min(40, Math.round(metrics.wpm * 0.4 + metrics.accuracy * 0.15));
      await TypingResult.create({
        userId: req.user._id,
        language: item.language === 'hi' ? 'hi' : 'en',
        mode: ['lesson', 'practice', 'test', 'ai_drill', 'custom'].includes(item.mode)
          ? item.mode
          : 'practice',
        ...metrics,
        xpEarned,
        isVerified: true,
      });

      importedCount += 1;
      totalImportedXP += xpEarned;

      if (metrics.wpm > req.user.stats.bestWPM) req.user.stats.bestWPM = metrics.wpm;
      if (item.language === 'hi' && metrics.wpm > req.user.stats.bestHindiWPM) {
        req.user.stats.bestHindiWPM = metrics.wpm;
      }
      if (item.language !== 'hi' && metrics.wpm > req.user.stats.bestEnglishWPM) {
        req.user.stats.bestEnglishWPM = metrics.wpm;
      }
      req.user.stats.totalPracticeSeconds += metrics.durationSeconds;
      req.user.stats.totalTests += 1;
    }

    if (importedCount > 0) {
      req.user.stats.totalXP += totalImportedXP;
      req.user.stats.level = calculateLevelFromXP(req.user.stats.totalXP);
      updateStreak(req.user);
      await evaluateAndUnlockAchievements(req.user, { wpm: req.user.stats.bestWPM });
      await req.user.save();
    }

    res.json({
      success: true,
      message: `Imported ${importedCount} guest practice session(s) safely.`,
      importedCount,
      xpEarned: totalImportedXP,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};
