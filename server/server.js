import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import matchRoutes from './routes/matchRoutes.js';
import barterRoutes from './routes/barterRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import { successResponse } from './utils/apiResponse.js';
import { protect } from './middleware/authMiddleware.js';

dotenv.config();
await connectDB();

const app = express();
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/user', protect, userRoutes);
app.use('/api/skills', protect, skillRoutes);
app.use('/api/match', protect, matchRoutes);
app.use('/api/barter', protect, barterRoutes);
app.use('/api/feedback', protect, feedbackRoutes);

app.get('/api/health', (req, res) => {
  successResponse(res, { message: 'Server is healthy', data: { status: 'OK' } });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
