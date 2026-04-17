import mongoose from 'mongoose';

import BarterRequest from '../models/BarterRequest.js';
import Skill from '../models/Skill.js';
import { successResponse } from '../utils/apiResponse.js';

const ensureDbConnection = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database is unavailable. Start MongoDB to use barter endpoints.',
    });
    return false;
  }

  return true;
};

const populateForList = [
  {
    path: 'senderId',
    select: 'name email college profileImage averageRating totalFeedbacks',
  },
  {
    path: 'receiverId',
    select: 'name email college profileImage averageRating totalFeedbacks',
  },
  {
    path: 'skillOfferedId',
    select: 'skillName category proficiencyLevel type userId',
  },
  {
    path: 'skillRequestedId',
    select: 'skillName category proficiencyLevel type userId',
  },
];

const validatePendingState = (barter, res) => {
  if (barter.status !== 'pending') {
    res.status(400).json({
      success: false,
      message: `Request is already ${barter.status}`,
    });
    return false;
  }

  return true;
};

export const sendRequest = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { receiverId, skillOfferedId, skillRequestedId, message } = req.body;
    const currentUserId = req.user._id.toString();

    if (receiverId === currentUserId) {
      return res.status(400).json({ success: false, message: 'Cannot send request to yourself' });
    }

    if (skillOfferedId === skillRequestedId) {
      return res.status(400).json({
        success: false,
        message: 'Offered and requested skills must be different',
      });
    }

    const existing = await BarterRequest.findOne({
      status: 'pending',
      $or: [
        { senderId: req.user._id, receiverId },
        { senderId: receiverId, receiverId: req.user._id },
      ],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request with this user',
      });
    }

    const offeredSkill = await Skill.findOne({
      _id: skillOfferedId,
      userId: req.user._id,
      type: 'offer',
    });

    if (!offeredSkill) {
      return res.status(400).json({
        success: false,
        message: 'Offered skill not found in your profile',
      });
    }

    const requestedSkill = await Skill.findOne({
      _id: skillRequestedId,
      userId: receiverId,
      type: 'offer',
    });

    if (!requestedSkill) {
      return res.status(400).json({
        success: false,
        message: 'Requested skill not found in receiver profile',
      });
    }

    const barter = await BarterRequest.create({
      senderId: req.user._id,
      receiverId,
      skillOfferedId,
      skillRequestedId,
      message,
    });

    return successResponse(res, {
      statusCode: 201,
      message: 'Barter request sent',
      data: { barter },
    });
  } catch (error) {
    return next(error);
  }
};

export const acceptRequest = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const barter = await BarterRequest.findById(req.params.id);
    if (!barter) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (barter.receiverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only receiver can accept this request' });
    }

    if (!validatePendingState(barter, res)) {
      return;
    }

    barter.status = 'accepted';
    await barter.save();

    return successResponse(res, {
      message: 'Request accepted',
      data: { barter },
    });
  } catch (error) {
    return next(error);
  }
};

export const rejectRequest = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const barter = await BarterRequest.findById(req.params.id);
    if (!barter) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (barter.receiverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only receiver can reject this request' });
    }

    if (!validatePendingState(barter, res)) {
      return;
    }

    barter.status = 'rejected';
    await barter.save();

    return successResponse(res, {
      message: 'Request rejected',
      data: { barter },
    });
  } catch (error) {
    return next(error);
  }
};

export const cancelRequest = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const barter = await BarterRequest.findById(req.params.id);
    if (!barter) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (barter.senderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only sender can cancel this request' });
    }

    if (!validatePendingState(barter, res)) {
      return;
    }

    barter.status = 'cancelled';
    await barter.save();

    return successResponse(res, {
      message: 'Request cancelled',
      data: { barter },
    });
  } catch (error) {
    return next(error);
  }
};

export const completeRequest = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const barter = await BarterRequest.findById(req.params.id);
    if (!barter) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const isParticipant =
      barter.senderId.toString() === req.user._id.toString() ||
      barter.receiverId.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Only barter participants can complete this request' });
    }

    if (barter.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: `Only accepted requests can be marked complete. Current status: ${barter.status}`,
      });
    }

    barter.status = 'completed';
    await barter.save();

    return successResponse(res, {
      message: 'Request marked as completed',
      data: { barter },
    });
  } catch (error) {
    return next(error);
  }
};

export const getMyRequests = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const [sent, received] = await Promise.all([
      BarterRequest.find({ senderId: req.user._id }).sort({ createdAt: -1 }).populate(populateForList),
      BarterRequest.find({ receiverId: req.user._id })
        .sort({ createdAt: -1 })
        .populate(populateForList),
    ]);

    return successResponse(res, {
      message: 'Requests fetched successfully',
      data: {
        sent,
        received,
        totalSent: sent.length,
        totalReceived: received.length,
      },
    });
  } catch (error) {
    return next(error);
  }
};
