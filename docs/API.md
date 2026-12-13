# TypeMaster REST API Reference

Base URL: `/api` (e.g., `http://localhost:5000/api`)

All responses follow a consistent JSON envelope:
```json
{ "success": true, ... }
```
or on error:
```json
{ "success": false, "message": "Human-readable error description" }
```

## Health Check
- `GET /api/health` — Returns service status and timestamp.

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register user (`displayName`, `username`, `email`, `password`, `preferredLanguage`). Sets HTTP-only JWT cookie + returns JWT token.
- `POST /api/auth/login` — Login via `identifier` (email or username) and `password`.
- `POST /api/auth/logout` — Clears HTTP-only auth cookie.
- `GET /api/auth/me` — Returns current authenticated user profile.
- `POST /api/auth/forgot-password` — Generates a 30-minute hashed password reset token.
- `POST /api/auth/reset-password` — Resets password using valid token.
- `POST /api/auth/import-guest` — Safely imports eligible local guest typing sessions (capped & verified server-side).

## Users (`/api/users`) — Authenticated
- `GET /api/users/profile` — Full profile, unlocked achievements, and lesson history.
- `PUT /api/users/profile` — Update `displayName`, `bio`, `avatarColor`, and `preferences`.
- `PUT /api/users/change-password` — Verify current password and hash new password.
- `GET /api/users/notifications` — User notifications and global admin announcements.

## Typing Academy & Progress (`/api/lessons`, `/api/progress`)
- `GET /api/lessons?language=en|hi` — Lists published lessons with unlock status and user progress.
- `GET /api/lessons/:id` — Lesson detail by MongoDB `_id` or `slug`, including ordered exercises.
- `GET /api/lessons/:id/exercises` — Ordered exercises for a lesson.
- `POST /api/lessons/:id/complete` — Authenticated; verifies metrics, marks completion, unlocks next level, awards XP once.
- `GET /api/progress` — All user lesson progress records.
- `GET /api/progress/:lessonId` — Single lesson progress record.

## Typing Engine Results (`/api/typing`) — Authenticated
- `POST /api/typing/results` — Computes verified WPM, Raw WPM, Net WPM, Accuracy, Error Rate, saves weak keys/bigrams, updates streak, evaluates achievements & daily challenges.
- `GET /api/typing/history?page=1&limit=20&language=en|hi&mode=...` — Paginated typing history.
- `GET /api/typing/statistics` — Aggregate English, Hindi, and overall typing stats.
- `GET /api/typing/weak-keys?language=en|hi` — Aggregated weak-key error profile.

## Typing Game Zone (`/api/games`)
- `GET /api/games` — Lists enabled games with personal high scores (if authenticated).
- `GET /api/games/:id` — Single game metadata by `_id` or `slug`.
- `POST /api/games/results` — Authenticated; records verified game score, awards XP, updates achievements & challenges.
- `GET /api/games/leaderboard?gameSlug=...&language=en|hi` — Top verified game scores.

## AI Smart Learning (`/api/ai`) — Authenticated
- `POST /api/ai/analyze` — Analyzes real typing history for weak keys, keyboard zones, error bigrams, adaptive difficulty, and coaching summary.
- `POST /api/ai/generate-exercise` — Generates a tailored English or Hindi drill targeting weak keys.
- `GET /api/ai/recommendations?language=en|hi` — Language-aware recommendations.

## Gamification, Challenges & Leaderboards
- `GET /api/achievements` / `GET /api/achievements/my`
- `GET /api/challenges` / `GET /api/challenges/today` / `POST /api/challenges/:id/complete`
- `GET /api/leaderboard?category=overall_wpm|xp|accuracy|english|hindi`
- `GET /api/leaderboard/weekly` / `GET /api/leaderboard/monthly`

## Dashboard & Certificates
- `GET /api/dashboard/overview` — Authenticated user overview, bilingual progress, daily missions, recent activity.
- `GET /api/dashboard/analytics?days=30&language=en|hi&mode=...` — Recharts-ready time-series and comparison datasets.
- `GET /api/certificates` — Issued certificates + server-verified eligibility catalog.
- `POST /api/certificates/generate` — Issues verified certificate (`english_academy`, `hindi_academy`, `all_lessons`, `wpm_milestone`).
- `GET /api/certificates/:id` — Public verification lookup by `TM-YYYY-XXXXXX` ID.
- `GET /api/certificates/:id/pdf` — Downloads generated PDF certificate (`application/pdf`).

## Admin Panel (`/api/admin`) — Admin Role Only
- `GET /api/admin/dashboard`, `GET /api/admin/analytics`
- `GET /api/admin/users`, `PUT /api/admin/users/:id`
- CRUD: `/api/admin/lessons`, `/api/admin/exercises`, `/api/admin/games`, `/api/admin/achievements`, `/api/admin/challenges`
- `POST /api/admin/announcements`
- `GET /api/admin/settings`, `PUT /api/admin/settings`
