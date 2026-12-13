import { createApp } from '../server/app.js';
import { connectDB } from '../server/config/db.js';

const app = createApp();

export default async function handler(req, res) {
  try {
    if (!req.url?.startsWith('/api/health')) {
      await connectDB();
    }
    return app(req, res);
  } catch (err) {
    console.error('Vercel API handler error:', err);
    return res.status(500).json({
      success: false,
      message: 'Database connection failed.',
    });
  }
}
