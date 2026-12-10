# TypeMaster Testing Documentation & Report

## Automated Test Suites

### 1. Backend Unit & Integration Tests (`server/tests/api.test.js`)
- **Runner**: Vitest + Supertest + `mongodb-memory-server` (real MongoDB engine in memory).
- **Command**: `npm run test:server` (or `npm test` from root)
- **Verified Coverage (10/10 Passed)**:
  1. Standard WPM (`correctChars / 5 / minutes`), Raw WPM, Accuracy, and Error Rate calculations.
  2. Progressive XP-to-Level math.
  3. `/api/health` endpoint availability.
  4. Idempotent database seeding (20 bilingual lessons, 80 exercises, 10 games, 16 achievements, 10 challenges) without duplicates on rerun.
  5. Registration, JWT authentication, `/api/auth/me`, forgot-password token generation, password reset, and login.
  6. Safe guest-to-account progress import (`/api/auth/import-guest`).
  7. Typing result persistence, weak-key & bigram tracking, automatic achievement unlocking, AI analysis (`local-rules-engine`), and Hindi AI drill generation.
  8. Lesson assessment completion and duplicate-XP prevention on repeat submission.
  9. Game score submission, global leaderboard retrieval, daily challenge XP claim + duplicate-claim rejection (`409`), verified certificate generation, and `application/pdf` certificate download.
  10. Admin RBAC enforcement (`403` for regular users, `200` for admin) and platform settings update.

### 2. Frontend Unit & Component Tests (`client/src/tests/app.test.jsx`)
- **Runner**: Vitest + React Testing Library + `jsdom`.
- **Command**: `npm run test:client` (or `npm test` from root)
- **Verified Coverage (7/7 Passed)**:
  1. Devanagari grapheme cluster preservation (`किताब` → `['कि', 'ता', 'ब']`).
  2. Unicode English and Hindi comparison accuracy.
  3. Client-side standard WPM & accuracy calculations.
  4. `HomePage` rendering and bilingual track links.
  5. `TypingEngine` live typing, completion callback, and completion screen.
  6. `VirtualKeyboard` rendering in both English QWERTY and Hindi InScript modes.
  7. Registry verification of all 10 distinct playable game engines.

### 3. Browser End-to-End Tests (`e2e/typemaster.spec.js`)
- **Runner**: Playwright (`npm run test:e2e` with dev servers active).
- **Flows**: Homepage bilingual tracks, Guest Typing Practice & Hindi switch, Game Zone 10-game catalog & Home Row Challenge launch.

### 4. Production Build Verification
- **Command**: `npm run build`
- **Result**: Vite 5 production build succeeded (`client/dist/` generated with vendor, Bootstrap, and Recharts code splitting).
