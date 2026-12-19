import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import parkingRoutes from './routes/parking.js';
import ownerRoutes from './routes/owner.js';
import adminRoutes from './routes/admin.js';
import vehicleRoutes from './routes/vehicles.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:3000').split(',').map(x => x.trim()), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected', phase: 1 }));
app.use('/api/auth', authRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use((err, req, res, next) => {
  if (err?.name === 'ZodError') return res.status(400).json({ message: 'Please check the submitted fields.', issues: err.issues });
  if (err?.code === 11000) return res.status(409).json({ message: 'That value is already registered.' });
  console.error(err.message);
  res.status(500).json({ message: 'Server error. Please try again.' });
});
export default app;
