import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../config/db.js';
import { createApp } from '../app.js';
import { seedDatabase } from '../seeders/seed.js';
import { computeVerifiedMetrics, calculateLevelFromXP } from '../utils/metrics.js';

let mongod;
let app;
let userToken;
let adminToken;
let firstEnLessonId;
let firstEnAssessmentId;
let firstChallengeId;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_for_vitest';
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await seedDatabase({ createDefaultAdmin: true });
  app = createApp();
});

afterAll(async () => {
  await disconnectDB();
  if (mongod) await mongod.stop();
});

describe('Typing Metrics Unit Tests', () => {
  it('computes standard WPM = correctChars / 5 / minutes and accuracy accurately', () => {
    const m = computeVerifiedMetrics({
      correctChars: 250,
      incorrectChars: 10,
      durationSeconds: 60,
    });
    expect(m.wpm).toBe(50);
    expect(m.rawWPM).toBe(52);
    expect(m.accuracy).toBe(96.2);
    expect(m.errorRate).toBe(3.8);
  });

  it('calculates progressive user levels from XP', () => {
    expect(calculateLevelFromXP(0)).toBe(1);
    expect(calculateLevelFromXP(125)).toBe(2);
    expect(calculateLevelFromXP(500)).toBe(3);
  });
});

describe('TypeMaster Full REST API Integration Tests', () => {
  it('GET /api/health returns service status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('Seeding is idempotent and contains 12 English + 12 Hindi lessons and 12 games', async () => {
    const rerun = await seedDatabase({ createDefaultAdmin: true });
    expect(rerun.lessons).toBe(24);
    expect(rerun.exercises).toBe(96);
    expect(rerun.games).toBe(12);

    const enRes = await request(app).get('/api/lessons?language=en');
    const hiRes = await request(app).get('/api/lessons?language=hi');
    const gamesRes = await request(app).get('/api/games');

    expect(enRes.status).toBe(200);
    expect(enRes.body.lessons).toHaveLength(12);
    expect(hiRes.body.lessons).toHaveLength(12);
    expect(gamesRes.body.games).toHaveLength(12);

    firstEnLessonId = enRes.body.lessons[0]._id;
  });

  it('Registers, logs in, fetches profile, and handles forgot/reset password', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      displayName: 'Aarav Kumar',
      username: 'aarav_typist',
      email: 'aarav@example.com',
      password: 'Password123!',
      preferredLanguage: 'en',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTruthy();
    expect(reg.body.user.password).toBeUndefined();
    userToken = reg.body.token;

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.username).toBe('aarav_typist');

    // Forgot & reset password flow
    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'aarav@example.com' });
    expect(forgot.status).toBe(200);
    expect(forgot.body.resetToken).toBeTruthy();

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body.resetToken,
      newPassword: 'NewPassword456!',
    });
    expect(reset.status).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      identifier: 'aarav@example.com',
      password: 'NewPassword456!',
    });
    expect(loginRes.status).toBe(200);
    userToken = loginRes.body.token;
  });

  it('Imports guest progress safely', async () => {
    const res = await request(app)
      .post('/api/auth/import-guest')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        typingResults: [
          { language: 'en', mode: 'practice', correctChars: 150, incorrectChars: 5, durationSeconds: 60 },
        ],
      });
    expect(res.status).toBe(200);
    expect(res.body.importedCount).toBe(1);
    expect(res.body.xpEarned).toBeGreaterThan(0);
  });

  it('Saves typing results, updates stats, unlocks achievements, and runs AI analysis', async () => {
    const saveRes = await request(app)
      .post('/api/typing/results')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        language: 'en',
        mode: 'test',
        correctChars: 240,
        incorrectChars: 6,
        durationSeconds: 60,
        weakKeys: [{ key: 'r', errors: 3, attempts: 12 }],
        errorBigrams: [{ bigram: 'th', count: 2 }],
      });
    expect(saveRes.status).toBe(201);
    expect(saveRes.body.result.wpm).toBe(48);
    expect(saveRes.body.result.accuracy).toBe(97.6);
    expect(saveRes.body.newlyUnlockedAchievements.length).toBeGreaterThan(0);

    const aiAnalyze = await request(app)
      .post('/api/ai/analyze')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ language: 'en' });
    expect(aiAnalyze.status).toBe(200);
    expect(aiAnalyze.body.analysis.weakKeys[0].key).toBe('r');
    expect(aiAnalyze.body.analysis.provider).toBe('local-rules-engine');

    const aiDrill = await request(app)
      .post('/api/ai/generate-exercise')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ language: 'hi' });
    expect(aiDrill.status).toBe(200);
    expect(aiDrill.body.exercise.language).toBe('hi');
    expect(aiDrill.body.exercise.content.length).toBeGreaterThan(10);
  });

  it('Completes Level 1 lesson without duplicating XP on repeat completion', async () => {
    const detail = await request(app)
      .get(`/api/lessons/${firstEnLessonId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(detail.status).toBe(200);
    const assessment = detail.body.exercises.find((e) => e.type === 'assessment');
    firstEnAssessmentId = assessment._id;

    const firstComplete = await request(app)
      .post(`/api/lessons/${firstEnLessonId}/complete`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        exerciseId: firstEnAssessmentId,
        correctChars: 120,
        incorrectChars: 2,
        durationSeconds: 60,
      });
    expect(firstComplete.status).toBe(200);
    expect(firstComplete.body.newlyCompleted).toBe(true);
    expect(firstComplete.body.xpEarned).toBe(100);

    // Repeat completion should NOT award duplicate XP
    const secondComplete = await request(app)
      .post(`/api/lessons/${firstEnLessonId}/complete`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        exerciseId: firstEnAssessmentId,
        correctChars: 120,
        incorrectChars: 2,
        durationSeconds: 60,
      });
    expect(secondComplete.status).toBe(200);
    expect(secondComplete.body.xpEarned).toBe(0);
  });

  it('Records game scores, returns leaderboard, challenges, dashboard, and generates verified PDF certificate', async () => {
    const gameRes = await request(app)
      .post('/api/games/results')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        gameSlug: 'type-racer',
        language: 'en',
        difficulty: 'medium',
        score: 1450,
        wpm: 48,
        accuracy: 96,
        durationSeconds: 60,
      });
    expect(gameRes.status).toBe(201);
    expect(gameRes.body.xpEarned).toBeGreaterThan(0);

    const lb = await request(app).get('/api/leaderboard');
    expect(lb.status).toBe(200);
    expect(lb.body.leaderboard.length).toBeGreaterThan(0);

    const chRes = await request(app)
      .get('/api/challenges/today')
      .set('Authorization', `Bearer ${userToken}`);
    expect(chRes.status).toBe(200);
    const completedChallenge = chRes.body.challenges.find((c) => c.completed);
    expect(completedChallenge).toBeTruthy();
    firstChallengeId = completedChallenge._id;

    const claim = await request(app)
      .post(`/api/challenges/${firstChallengeId}/complete`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(claim.status).toBe(200);

    // Duplicate claim rejected
    const dupClaim = await request(app)
      .post(`/api/challenges/${firstChallengeId}/complete`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(dupClaim.status).toBe(409);

    // Certificate generation (48 WPM / 97.6% qualifies for wpm_milestone)
    const certGen = await request(app)
      .post('/api/certificates/generate')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ type: 'wpm_milestone' });
    expect(certGen.status).toBe(201);
    expect(certGen.body.certificate.certificateId).toMatch(/^TM-/);

    const pdfRes = await request(app).get(
      `/api/certificates/${certGen.body.certificate.certificateId}/pdf`
    );
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');

    // Dashboard overview & analytics
    const dash = await request(app)
      .get('/api/dashboard/overview')
      .set('Authorization', `Bearer ${userToken}`);
    expect(dash.status).toBe(200);
    expect(dash.body.overview.englishProgress.lessonsCompleted).toBe(1);
  });

  it('Enforces admin RBAC and allows admin dashboard & settings updates', async () => {
    const denied = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    expect(denied.status).toBe(403);

    const adminLogin = await request(app).post('/api/auth/login').send({
      identifier: 'admin@typemaster.app',
      password: process.env.ADMIN_PASSWORD || 'Admin@TypeMaster2026!',
    });
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.token;

    const adminDash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDash.status).toBe(200);
    expect(adminDash.body.dashboard.totalUsers).toBeGreaterThanOrEqual(2);

    const updateSettings = await request(app)
      .put('/api/admin/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ announcementBanner: 'Welcome to TypeMaster 2026!' });
    expect(updateSettings.status).toBe(200);
    expect(updateSettings.body.settings.announcementBanner).toBe('Welcome to TypeMaster 2026!');
  });
});
