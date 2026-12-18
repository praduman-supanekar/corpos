import { connectDB } from '../config/database.js';

export const ensureDb = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection error:', err.message);
    res.status(503).json({
      success: false,
      message: 'Database connection failed. Check MONGODB_URI and Atlas network access.',
    });
  }
};
