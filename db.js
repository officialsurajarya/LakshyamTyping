import mongoose from 'mongoose';

export const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri, {
    autoIndex: true,
  });
  return conn;
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
};
