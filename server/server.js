import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seeders/seed.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const app = createApp();

const startServer = async () => {
  try {
    await connectDB();
    if (process.env.AUTO_SEED === 'true') {
      await seedDatabase();
    }
    app.listen(PORT, () => {
      console.log(`Lakshyam Typing API server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start Lakshyam Typing server:', err.message);
    process.exit(1);
  }
};

startServer();
