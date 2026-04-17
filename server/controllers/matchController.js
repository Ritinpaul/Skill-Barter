import mongoose from 'mongoose';

import Skill from '../models/Skill.js';
import User from '../models/User.js';
import { successResponse } from '../utils/apiResponse.js';

const normalizeSkill = (value = '') => value.trim().toLowerCase();

const toSkillView = (skill) => ({
  _id: skill._id,
  skillName: skill.skillName,
  type: skill.type,
  category: skill.category,
  proficiencyLevel: skill.proficiencyLevel,
  description: skill.description,
});

const uniqueById = (skills) => {
  const seen = new Set();
  const unique = [];

  for (const skill of skills) {
    const key = skill._id.toString();
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    unique.push(skill);
  }

  return unique;
};

const ensureDbConnection = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database is unavailable. Start MongoDB to use matching endpoints.',
    });
    return false;
  }

  return true;
};

const buildMySkillIndex = (mySkills) => {
  const myOfferSkills = mySkills.filter((skill) => skill.type === 'offer').map(toSkillView);
  const myWantSkills = mySkills.filter((skill) => skill.type === 'want').map(toSkillView);

  const myOfferSet = new Set(myOfferSkills.map((skill) => normalizeSkill(skill.skillName)));
  const myWantSet = new Set(myWantSkills.map((skill) => normalizeSkill(skill.skillName)));
  const myOfferByName = new Map(
    myOfferSkills.map((skill) => [normalizeSkill(skill.skillName), skill])
  );

  return {
    myOfferSkills,
    myWantSkills,
    myOfferSet,
    myWantSet,
    myOfferByName,
  };
};

const buildMatchEntry = ({ candidateUser, candidateSkills, mySkillIndex, includeZero = false }) => {
  const skillsTheyOffer = candidateSkills
    .filter((skill) => skill.type === 'offer')
    .map(toSkillView);

  const skillsTheyWant = candidateSkills.filter((skill) => skill.type === 'want').map(toSkillView);

  const relevantOffers = skillsTheyOffer.filter((skill) =>
    mySkillIndex.myWantSet.has(normalizeSkill(skill.skillName))
  );

  const relevantWants = skillsTheyWant.filter((skill) =>
    mySkillIndex.myOfferSet.has(normalizeSkill(skill.skillName))
  );

  const skillsYouCanOffer = uniqueById(
    relevantWants
      .map((skill) => mySkillIndex.myOfferByName.get(normalizeSkill(skill.skillName)))
      .filter(Boolean)
  );

  const matchScore = relevantOffers.length + relevantWants.length;

  if (!includeZero && matchScore === 0) {
    return null;
  }

  return {
    user: {
      _id: candidateUser._id,
      name: candidateUser.name,
      email: candidateUser.email,
      bio: candidateUser.bio,
      college: candidateUser.college,
      profileImage: candidateUser.profileImage,
      averageRating: candidateUser.averageRating,
      totalFeedbacks: candidateUser.totalFeedbacks,
    },
    skillsTheyOffer,
    skillsTheyWant,
    relevantOffers,
    relevantWants,
    skillsYouCanOffer,
    skillsYouCanRequest: relevantOffers,
    skillsYouOffer: skillsYouCanOffer.map((skill) => skill.skillName),
    matchScore,
  };
};

export const getMatches = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const category = req.query.category?.trim();

    const mySkills = await Skill.find({
      userId: req.user._id,
      ...(category ? { category } : {}),
    });

    const mySkillIndex = buildMySkillIndex(mySkills);

    if (mySkillIndex.myOfferSkills.length === 0 && mySkillIndex.myWantSkills.length === 0) {
      return successResponse(res, {
        message: 'No matches found',
        data: {
          matches: [],
          total: 0,
          filters: { category: category || null },
        },
      });
    }

    const matchClauses = [];

    if (mySkillIndex.myWantSet.size > 0) {
      matchClauses.push({
        type: 'offer',
        skillNameNormalized: { $in: [...mySkillIndex.myWantSet] },
      });
    }

    if (mySkillIndex.myOfferSet.size > 0) {
      matchClauses.push({
        type: 'want',
        skillNameNormalized: { $in: [...mySkillIndex.myOfferSet] },
      });
    }

    const candidateSkills = await Skill.find({
      userId: { $ne: req.user._id },
      ...(category ? { category } : {}),
      $or: matchClauses,
    }).populate('userId', 'name email bio college profileImage averageRating totalFeedbacks');

    const groupedByUser = new Map();

    for (const skill of candidateSkills) {
      const userId = skill.userId._id.toString();

      if (!groupedByUser.has(userId)) {
        groupedByUser.set(userId, {
          user: skill.userId,
          skills: [],
        });
      }

      groupedByUser.get(userId).skills.push(skill);
    }

    const matches = [...groupedByUser.values()]
      .map((entry) =>
        buildMatchEntry({
          candidateUser: entry.user,
          candidateSkills: entry.skills,
          mySkillIndex,
        })
      )
      .filter(Boolean)
      .sort((a, b) => b.matchScore - a.matchScore);

    return successResponse(res, {
      message: 'Matches fetched successfully',
      data: {
        matches,
        total: matches.length,
        filters: { category: category || null },
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getMatchWithUser = async (req, res, next) => {
  try {
    if (!ensureDbConnection(res)) {
      return;
    }

    const { userId } = req.params;
    const category = req.query.category?.trim();

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot calculate match score against your own profile',
      });
    }

    const candidateUser = await User.findById(userId).select(
      'name email bio college profileImage averageRating totalFeedbacks'
    );

    if (!candidateUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const [mySkills, candidateSkills] = await Promise.all([
      Skill.find({ userId: req.user._id, ...(category ? { category } : {}) }),
      Skill.find({ userId, ...(category ? { category } : {}) }),
    ]);

    const mySkillIndex = buildMySkillIndex(mySkills);

    const match = buildMatchEntry({
      candidateUser,
      candidateSkills,
      mySkillIndex,
      includeZero: true,
    });

    return successResponse(res, {
      message: 'Match score fetched successfully',
      data: {
        match,
        hasMatch: match.matchScore > 0,
        filters: { category: category || null },
      },
    });
  } catch (error) {
    return next(error);
  }
};
