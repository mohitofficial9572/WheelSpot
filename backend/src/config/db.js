import dns from 'node:dns';
import mongoose from 'mongoose';

dns.setServers(['8.8.8.8']);

export async function connectDB() {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('YOUR_PASSWORD')) {
    throw new Error('Set the actual MongoDB Atlas URI in backend/.env. Never paste the password into chat.');
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
    mongoose.connection.on('disconnected', () => console.error('MongoDB disconnected.'));
    mongoose.connection.on('error', (err) => console.error('MongoDB connection error:', err.message));
    return true;
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    throw err;
  }
}
