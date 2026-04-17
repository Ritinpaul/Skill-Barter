import mongoose from 'mongoose';

import Skill from '../models/Skill.js';
import { successResponse } from '../utils/apiResponse.js';

const ensureDbConnection = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database is unavailable. Start MongoDB to use skill endpoints.',
    });
    return false;
  }

  return true;
};

export const addSkill = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { skillName, type, category, proficiencyLevel, description } = req.body;
    const normalizedName = skillName.trim().toLowerCase();

    const existingSkill = await Skill.findOne({
      userId: req.user._id,
      skillNameNormalized: normalizedName,
      type,
    });

    if (existingSkill) {
      return res.status(400).json({
        success: false,
        message: `You already listed "${skillName.trim()}" as ${type}`,
      });
    }

    const skill = await Skill.create({
      userId: req.user._id,
      skillName,
      type,
      category,
      proficiencyLevel,
      description,
    });

    return successResponse(res, {
      statusCode: 201,
      message: 'Skill added successfully',
      data: { skill },
    });
  } catch (error) {
    return next(error);
  }
};

export const getMySkills = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const skills = await Skill.find({ userId: req.user._id }).sort({ createdAt: -1 });

    const offered = skills.filter((skill) => skill.type === 'offer');
    const wanted = skills.filter((skill) => skill.type === 'want');

    return successResponse(res, {
      message: 'Skills fetched successfully',
      data: {
        skills,
        offered,
        wanted,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getAllSkills = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const skills = await Skill.find()
      .populate('userId', 'name college profileImage averageRating totalFeedbacks')
      .sort({ createdAt: -1 });

    return successResponse(res, {
      message: 'All skills fetched successfully',
      data: { skills },
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteSkill = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill not found' });
    }

    if (skill.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this skill' });
    }

    await skill.deleteOne();

    return successResponse(res, {
      message: 'Skill deleted successfully',
      data: null,
    });
  } catch (error) {
    return next(error);
  }
};