import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { successResponse } from '../utils/apiResponse.js';
import mongoose from 'mongoose';

const ensureDbConnection = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database is unavailable. Start MongoDB to use authentication endpoints.',
    });
    return false;
  }

  return true;
};

const mapUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  bio: user.bio,
  college: user.college,
  profileImage: user.profileImage,
  averageRating: user.averageRating,
  totalFeedbacks: user.totalFeedbacks,
});

export const register = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { name, email, password, college } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, college });
    const token = generateToken(user._id);

    return successResponse(res, {
      statusCode: 201,
      message: 'Account created successfully',
      data: { token, user: mapUser(user) },
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    return successResponse(res, {
      message: 'Login successful',
      data: { token, user: mapUser(user) },
    });
  } catch (error) {
    return next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    return successResponse(res, {
      message: 'User fetched successfully',
      data: mapUser(req.user),
    });
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    return successResponse(res, {
      message: 'Logout successful',
      data: null,
    });
  } catch (error) {
    return next(error);
  }
};
