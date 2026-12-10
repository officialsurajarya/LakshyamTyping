# TypeMaster Deployment Guide (MongoDB Atlas + Render + Vercel)

## Step 1: Set Up MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with Read/Write permissions.
3. Under **Network Access**, allow access from your Render service (or `0.0.0.0/0` for initial deployment).
4. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/typemaster?retryWrites=true&w=majority
   ```

## Step 2: Deploy Backend to Render
1. Push the `TypeMaster` repository to GitHub.
2. In [Render](https://render.com), choose **New → Blueprint** and select your repo (it automatically reads `render.yaml`), OR create a **Web Service** manually:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Configure Environment Variables in Render:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `JWT_SECRET=<strong 64-character random string>`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
   - `AUTO_SEED=true` (seeds all 20 lessons, 80 exercises, 10 games, 16 achievements, and 10 challenges idempotently on boot)
   - `AI_PROVIDER=local` (or `openai` / `gemini` with `AI_API_KEY`)
4. Deploy and confirm `https://<your-render-service>.onrender.com/api/health` returns `{ "status": "ok" }`.

## Step 3: Deploy Frontend to Vercel
1. In [Vercel](https://vercel.com), import the GitHub repository.
2. Set **Root Directory** to `client`.
3. Framework Preset: **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Add Environment Variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
5. `client/vercel.json` is preconfigured with SPA fallback rewrites so all React Router routes work on page refresh.
6. Deploy and update `CLIENT_URL` in Render to match your live Vercel URL!
