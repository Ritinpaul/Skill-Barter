import mongoose from 'mongoose';

import Skill from '../models/Skill.js';
import User from '../models/User.js';
import { uploadProfileImageToStorage } from '../utils/imageStorage.js';
import { successResponse } from '../utils/apiResponse.js';

const ensureDbConnection = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database is unavailable. Start MongoDB to use profile endpoints.',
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
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const escapeRegExp = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const attachOfferPreviewsToUsers = async (users) => {
  if (!users.length) {
    return users;
  }

  const userIds = users.map((user) => user._id);
  const offeredSkills = await Skill.find({
    userId: { $in: userIds },
    type: 'offer',
  })
    .select('userId skillName category proficiencyLevel')
    .sort({ createdAt: -1 })
    .lean();

  const skillsByUser = new Map();

  for (const skill of offeredSkills) {
    const userId = skill.userId.toString();
    if (!skillsByUser.has(userId)) {
      skillsByUser.set(userId, []);
    }

    const list = skillsByUser.get(userId);
    if (list.length < 4) {
      list.push(skill);
    }
  }

  return users.map((user) => ({
    ...user,
    offeredSkillsPreview: skillsByUser.get(user._id.toString()) || [],
  }));
};

export const getProfile = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const skills = await Skill.find({ userId: user._id }).sort({ createdAt: -1 });

    const offeredSkills = skills.filter((skill) => skill.type === 'offer');
    const wantedSkills = skills.filter((skill) => skill.type === 'want');

    return successResponse(res, {
      message: 'Profile fetched successfully',
      data: {
        user: mapUser(user),
        skills: {
          all: skills,
          offered: offeredSkills,
          wanted: wantedSkills,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { name, bio, college } = req.body;

    const updates = {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(bio !== undefined ? { bio: bio.trim() } : {}),
      ...(college !== undefined ? { college: college.trim() } : {}),
    };

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, {
      message: 'Profile updated successfully',
      data: { user: mapUser(updatedUser) },
    });
  } catch (error) {
    return next(error);
  }
};

export const uploadProfileImage = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { imageBase64 } = req.body;

    const uploadResult = await uploadProfileImageToStorage({
      imageBase64,
      userId: req.user._id.toString(),
    });

    const profileImage = uploadResult.secureUrl || uploadResult.secure_url;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage },
      { new: true }
    );

    return successResponse(res, {
      message: 'Profile image uploaded successfully',
      data: { user: mapUser(updatedUser) },
    });
  } catch (error) {
    if (error?.message?.includes('credentials') || error?.message?.includes('STORAGE_PROVIDER') || error?.message?.includes('data URL')) {
      return res.status(400).json({ success: false, message: error.message });
    }

    return next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const users = await User.find({ _id: { $ne: req.user._id } })
      .select('name email bio college profileImage averageRating totalFeedbacks createdAt')
      .sort({ createdAt: -1 })
      .lean();

    const usersWithSkills = await attachOfferPreviewsToUsers(users);

    return successResponse(res, {
      message: 'Users fetched successfully',
      data: {
        users: usersWithSkills,
        total: usersWithSkills.length,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const searchUsersBySkill = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const rawSkillQuery = (req.query.skill || '').trim().toLowerCase();
    if (rawSkillQuery.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Skill query must be at least 2 characters',
      });
    }

    const skillRegex = new RegExp(escapeRegExp(rawSkillQuery), 'i');

    const matchingSkills = await Skill.find({
      userId: { $ne: req.user._id },
      type: 'offer',
      skillNameNormalized: { $regex: skillRegex },
    })
      .select('userId skillName category proficiencyLevel')
      .sort({ createdAt: -1 })
      .lean();

    if (!matchingSkills.length) {
      return successResponse(res, {
        message: 'No users found for this skill query',
        data: {
          users: [],
          total: 0,
          query: rawSkillQuery,
        },
      });
    }

    const matchedSkillsByUser = new Map();

    for (const skill of matchingSkills) {
      const userId = skill.userId.toString();
      if (!matchedSkillsByUser.has(userId)) {
        matchedSkillsByUser.set(userId, []);
      }

      const list = matchedSkillsByUser.get(userId);
      if (!list.some((item) => item.skillName.toLowerCase() === skill.skillName.toLowerCase())) {
        list.push(skill);
      }
    }

    const users = await User.find({ _id: { $in: [...matchedSkillsByUser.keys()] } })
      .select('name email bio college profileImage averageRating totalFeedbacks createdAt')
      .sort({ averageRating: -1, totalFeedbacks: -1, name: 1 })
      .lean();

    const usersWithPreview = await attachOfferPreviewsToUsers(users);
    const usersWithMatches = usersWithPreview.map((user) => ({
      ...user,
      matchedSkills: matchedSkillsByUser.get(user._id.toString()) || [],
    }));

    return successResponse(res, {
      message: 'Users fetched by skill successfully',
      data: {
        users: usersWithMatches,
        total: usersWithMatches.length,
        query: rawSkillQuery,
      },
    });
  } catch (error) {
    return next(error);
  }
};