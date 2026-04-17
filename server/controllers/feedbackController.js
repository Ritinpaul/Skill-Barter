import mongoose from 'mongoose';

import BarterRequest from '../models/BarterRequest.js';
import Feedback from '../models/Feedback.js';
import User from '../models/User.js';
import { successResponse } from '../utils/apiResponse.js';

const ensureDbConnection = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database is unavailable. Start MongoDB to use feedback endpoints.',
    });
    return false;
  }

  return true;
};

const recalculateUserRating = async (userId) => {
  const [stats] = await Feedback.aggregate([
    { $match: { toUser: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$toUser',
        averageRating: { $avg: '$rating' },
        totalFeedbacks: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats ? Number(stats.averageRating.toFixed(2)) : 0;
  const totalFeedbacks = stats ? stats.totalFeedbacks : 0;

  await User.findByIdAndUpdate(userId, {
    averageRating,
    totalFeedbacks,
  });
};

export const addFeedback = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { barterId, toUser, rating, comment } = req.body;

    const barter = await BarterRequest.findById(barterId);
    if (!barter) {
      return res.status(404).json({ success: false, message: 'Barter request not found' });
    }

    if (barter.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Barter must be completed before feedback can be submitted',
      });
    }

    const currentUserId = req.user._id.toString();
    const senderId = barter.senderId.toString();
    const receiverId = barter.receiverId.toString();
    const targetUserId = toUser.toString();

    const isSender = senderId === currentUserId;
    const isReceiver = receiverId === currentUserId;

    if (!isSender && !isReceiver) {
      return res.status(403).json({ success: false, message: 'Not a participant of this barter' });
    }

    if (targetUserId === currentUserId) {
      return res.status(400).json({ success: false, message: 'You cannot submit feedback for yourself' });
    }

    const expectedRecipient = isSender ? receiverId : senderId;
    if (targetUserId !== expectedRecipient) {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be submitted for the other barter participant',
      });
    }

    const alreadyGiven = await Feedback.findOne({
      barterId,
      fromUser: req.user._id,
    });

    if (alreadyGiven) {
      return res.status(400).json({
        success: false,
        message: 'Feedback already submitted for this barter',
      });
    }

    const feedback = await Feedback.create({
      barterId,
      fromUser: req.user._id,
      toUser,
      rating,
      comment,
    });

    if (isSender) {
      barter.feedbackGiven.sender = true;
    }

    if (isReceiver) {
      barter.feedbackGiven.receiver = true;
    }

    await barter.save();
    await recalculateUserRating(toUser);

    return successResponse(res, {
      statusCode: 201,
      message: 'Feedback submitted successfully',
      data: { feedback },
    });
  } catch (error) {
    return next(error);
  }
};

export const getFeedback = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { userId } = req.params;

    const [targetUser, feedbacks] = await Promise.all([
      User.findById(userId).select('name college profileImage averageRating totalFeedbacks'),
      Feedback.find({ toUser: userId })
        .sort({ createdAt: -1 })
        .populate({
          path: 'fromUser',
          select: 'name college profileImage averageRating totalFeedbacks',
        })
        .populate({ path: 'barterId', select: 'status createdAt updatedAt' }),
    ]);

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return successResponse(res, {
      message: 'Feedback fetched successfully',
      data: {
        user: targetUser,
        feedbacks,
        summary: {
          averageRating: targetUser.averageRating,
          totalFeedbacks: targetUser.totalFeedbacks,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};