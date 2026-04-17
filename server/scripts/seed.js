import dotenv from 'dotenv';
import mongoose from 'mongoose';

import BarterRequest from '../models/BarterRequest.js';
import Feedback from '../models/Feedback.js';
import Skill from '../models/Skill.js';
import User from '../models/User.js';

dotenv.config();

const defaultPassword = 'password123';

const userSeeds = [
  {
    name: 'Ritin Singh',
    email: 'ritin.seed@gmail.com',
    college: 'SRM Institute of Science and Technology',
    bio: 'Full-stack learner focused on practical coding projects.',
  },
  {
    name: 'Priyanka Nair',
    email: 'priyanka.seed@gmail.com',
    college: 'VIT Chennai',
    bio: 'Frontend enthusiast who loves building polished interfaces.',
  },
  {
    name: 'Arjun Mehta',
    email: 'arjun.seed@gmail.com',
    college: 'BITS Pilani',
    bio: 'Design thinker helping teams with product visuals.',
  },
  {
    name: 'Neha Verma',
    email: 'neha.seed@gmail.com',
    college: 'Delhi University',
    bio: 'Content strategist with a passion for storytelling.',
  },
  {
    name: 'Sam Joseph',
    email: 'sam.seed@gmail.com',
    college: 'Christ University',
    bio: 'Growth marketer who experiments with SEO and campaigns.',
  },
  {
    name: 'Dev Malhotra',
    email: 'dev.seed@gmail.com',
    college: 'IIT Madras',
    bio: 'Public speaking mentor and career prep guide.',
  },
  {
    name: 'Meera Iyer',
    email: 'meera.seed@gmail.com',
    college: 'Anna University',
    bio: 'Language learner and creative hobbyist.',
  },
  {
    name: 'Kabir Khan',
    email: 'kabir.seed@gmail.com',
    college: 'NMIMS Mumbai',
    bio: 'Photography hobbyist and music lover.',
  },
];

const skillSeeds = [
  { email: 'ritin.seed@gmail.com', skillName: 'Python', type: 'offer', category: 'Programming', proficiencyLevel: 'Advanced' },
  { email: 'ritin.seed@gmail.com', skillName: 'SQL', type: 'offer', category: 'Data Science', proficiencyLevel: 'Intermediate' },
  { email: 'ritin.seed@gmail.com', skillName: 'React', type: 'want', category: 'Programming', proficiencyLevel: 'Beginner' },
  { email: 'ritin.seed@gmail.com', skillName: 'Public Speaking', type: 'want', category: 'Other', proficiencyLevel: 'Beginner' },

  { email: 'priyanka.seed@gmail.com', skillName: 'React', type: 'offer', category: 'Programming', proficiencyLevel: 'Advanced' },
  { email: 'priyanka.seed@gmail.com', skillName: 'UI Design', type: 'offer', category: 'Design', proficiencyLevel: 'Advanced' },
  { email: 'priyanka.seed@gmail.com', skillName: 'Python', type: 'want', category: 'Programming', proficiencyLevel: 'Beginner' },
  { email: 'priyanka.seed@gmail.com', skillName: 'Data Visualization', type: 'want', category: 'Data Science', proficiencyLevel: 'Beginner' },

  { email: 'arjun.seed@gmail.com', skillName: 'Figma', type: 'offer', category: 'Design', proficiencyLevel: 'Advanced' },
  { email: 'arjun.seed@gmail.com', skillName: 'Branding', type: 'offer', category: 'Design', proficiencyLevel: 'Intermediate' },
  { email: 'arjun.seed@gmail.com', skillName: 'Content Writing', type: 'want', category: 'Writing', proficiencyLevel: 'Beginner' },
  { email: 'arjun.seed@gmail.com', skillName: 'SQL', type: 'want', category: 'Data Science', proficiencyLevel: 'Beginner' },

  { email: 'neha.seed@gmail.com', skillName: 'Content Writing', type: 'offer', category: 'Writing', proficiencyLevel: 'Advanced' },
  { email: 'neha.seed@gmail.com', skillName: 'Video Editing', type: 'offer', category: 'Other', proficiencyLevel: 'Intermediate' },
  { email: 'neha.seed@gmail.com', skillName: 'Figma', type: 'want', category: 'Design', proficiencyLevel: 'Beginner' },
  { email: 'neha.seed@gmail.com', skillName: 'React', type: 'want', category: 'Programming', proficiencyLevel: 'Beginner' },

  { email: 'sam.seed@gmail.com', skillName: 'Digital Marketing', type: 'offer', category: 'Marketing', proficiencyLevel: 'Advanced' },
  { email: 'sam.seed@gmail.com', skillName: 'SEO', type: 'offer', category: 'Marketing', proficiencyLevel: 'Advanced' },
  { email: 'sam.seed@gmail.com', skillName: 'Video Editing', type: 'want', category: 'Other', proficiencyLevel: 'Beginner' },
  { email: 'sam.seed@gmail.com', skillName: 'Spanish Basics', type: 'want', category: 'Language', proficiencyLevel: 'Beginner' },

  { email: 'dev.seed@gmail.com', skillName: 'Public Speaking', type: 'offer', category: 'Other', proficiencyLevel: 'Advanced' },
  { email: 'dev.seed@gmail.com', skillName: 'Career Guidance', type: 'offer', category: 'Other', proficiencyLevel: 'Advanced' },
  { email: 'dev.seed@gmail.com', skillName: 'SQL', type: 'want', category: 'Data Science', proficiencyLevel: 'Beginner' },
  { email: 'dev.seed@gmail.com', skillName: 'Digital Marketing', type: 'want', category: 'Marketing', proficiencyLevel: 'Beginner' },

  { email: 'meera.seed@gmail.com', skillName: 'Spanish Basics', type: 'offer', category: 'Language', proficiencyLevel: 'Intermediate' },
  { email: 'meera.seed@gmail.com', skillName: 'Music Theory', type: 'offer', category: 'Music', proficiencyLevel: 'Intermediate' },
  { email: 'meera.seed@gmail.com', skillName: 'Photography', type: 'want', category: 'Photography', proficiencyLevel: 'Beginner' },
  { email: 'meera.seed@gmail.com', skillName: 'UI Design', type: 'want', category: 'Design', proficiencyLevel: 'Beginner' },

  { email: 'kabir.seed@gmail.com', skillName: 'Photography', type: 'offer', category: 'Photography', proficiencyLevel: 'Advanced' },
  { email: 'kabir.seed@gmail.com', skillName: 'Guitar', type: 'offer', category: 'Music', proficiencyLevel: 'Intermediate' },
  { email: 'kabir.seed@gmail.com', skillName: 'Marketing', type: 'want', category: 'Marketing', proficiencyLevel: 'Beginner' },
  { email: 'kabir.seed@gmail.com', skillName: 'Data Science', type: 'want', category: 'Data Science', proficiencyLevel: 'Beginner' },
];

const barterSeeds = [
  {
    senderEmail: 'ritin.seed@gmail.com',
    receiverEmail: 'priyanka.seed@gmail.com',
    offeredSkillName: 'Python',
    requestedSkillName: 'React',
    status: 'completed',
    message: 'I can help you with Python fundamentals. Can you teach me React basics?',
  },
  {
    senderEmail: 'arjun.seed@gmail.com',
    receiverEmail: 'neha.seed@gmail.com',
    offeredSkillName: 'Figma',
    requestedSkillName: 'Content Writing',
    status: 'completed',
    message: 'Let us swap design and writing sessions this weekend.',
  },
  {
    senderEmail: 'dev.seed@gmail.com',
    receiverEmail: 'ritin.seed@gmail.com',
    offeredSkillName: 'Public Speaking',
    requestedSkillName: 'SQL',
    status: 'accepted',
    message: 'Happy to coach speaking confidence if you can guide SQL queries.',
  },
  {
    senderEmail: 'sam.seed@gmail.com',
    receiverEmail: 'kabir.seed@gmail.com',
    offeredSkillName: 'SEO',
    requestedSkillName: 'Photography',
    status: 'pending',
    message: 'I can optimize your portfolio SEO in exchange for photography lessons.',
  },
  {
    senderEmail: 'meera.seed@gmail.com',
    receiverEmail: 'sam.seed@gmail.com',
    offeredSkillName: 'Spanish Basics',
    requestedSkillName: 'Digital Marketing',
    status: 'rejected',
    message: 'Would love to learn digital marketing while teaching beginner Spanish.',
  },
  {
    senderEmail: 'neha.seed@gmail.com',
    receiverEmail: 'arjun.seed@gmail.com',
    offeredSkillName: 'Video Editing',
    requestedSkillName: 'Branding',
    status: 'cancelled',
    message: 'Can we trade video editing tips for branding strategy?',
  },
];

const feedbackSeeds = [
  {
    barterIndex: 0,
    fromEmail: 'ritin.seed@gmail.com',
    toEmail: 'priyanka.seed@gmail.com',
    rating: 5,
    comment: 'Super clear React explanations and excellent practice tasks.',
  },
  {
    barterIndex: 0,
    fromEmail: 'priyanka.seed@gmail.com',
    toEmail: 'ritin.seed@gmail.com',
    rating: 4,
    comment: 'Great Python mentoring and patient guidance during debugging.',
  },
  {
    barterIndex: 1,
    fromEmail: 'arjun.seed@gmail.com',
    toEmail: 'neha.seed@gmail.com',
    rating: 5,
    comment: 'Neha gave amazing feedback on copy structure and tone.',
  },
];

const connectDatabase = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing in environment');
  }

  await mongoose.connect(mongoUri);
};

const recalculateUserRatings = async () => {
  const users = await User.find({}, '_id');

  for (const user of users) {
    const stats = await Feedback.aggregate([
      { $match: { toUser: user._id } },
      {
        $group: {
          _id: '$toUser',
          avg: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    const averageRating = stats.length ? Number(stats[0].avg.toFixed(2)) : 0;
    const totalFeedbacks = stats.length ? stats[0].count : 0;

    await User.findByIdAndUpdate(user._id, { averageRating, totalFeedbacks });
  }
};

const run = async () => {
  await connectDatabase();

  await Promise.all([
    Feedback.deleteMany({}),
    BarterRequest.deleteMany({}),
    Skill.deleteMany({}),
    User.deleteMany({}),
  ]);

  const users = await User.create(
    userSeeds.map((user) => ({
      ...user,
      password: defaultPassword,
    }))
  );

  const userByEmail = new Map(users.map((user) => [user.email, user]));

  const skills = await Skill.create(
    skillSeeds.map((skill) => {
      const owner = userByEmail.get(skill.email);
      if (!owner) {
        throw new Error(`Cannot create skill for missing user ${skill.email}`);
      }

      return {
        userId: owner._id,
        skillName: skill.skillName,
        type: skill.type,
        category: skill.category,
        proficiencyLevel: skill.proficiencyLevel,
        description: `${skill.skillName} (${skill.type})`,
      };
    })
  );

  const offerSkillByKey = new Map(
    skills
      .filter((skill) => skill.type === 'offer')
      .map((skill) => {
        const user = users.find((candidate) => candidate._id.toString() === skill.userId.toString());
        return [`${user.email}::${skill.skillName.toLowerCase()}`, skill];
      })
  );

  const barters = await BarterRequest.create(
    barterSeeds.map((barter) => {
      const sender = userByEmail.get(barter.senderEmail);
      const receiver = userByEmail.get(barter.receiverEmail);
      const offeredSkill = offerSkillByKey.get(`${barter.senderEmail}::${barter.offeredSkillName.toLowerCase()}`);
      const requestedSkill = offerSkillByKey.get(
        `${barter.receiverEmail}::${barter.requestedSkillName.toLowerCase()}`
      );

      if (!sender || !receiver || !offeredSkill || !requestedSkill) {
        throw new Error(`Invalid barter seed: ${JSON.stringify(barter)}`);
      }

      return {
        senderId: sender._id,
        receiverId: receiver._id,
        skillOfferedId: offeredSkill._id,
        skillRequestedId: requestedSkill._id,
        message: barter.message,
        status: barter.status,
        feedbackGiven: { sender: false, receiver: false },
      };
    })
  );

  for (const feedbackSeed of feedbackSeeds) {
    const barter = barters[feedbackSeed.barterIndex];
    const fromUser = userByEmail.get(feedbackSeed.fromEmail);
    const toUser = userByEmail.get(feedbackSeed.toEmail);

    if (!barter || !fromUser || !toUser) {
      throw new Error(`Invalid feedback seed: ${JSON.stringify(feedbackSeed)}`);
    }

    await Feedback.create({
      barterId: barter._id,
      fromUser: fromUser._id,
      toUser: toUser._id,
      rating: feedbackSeed.rating,
      comment: feedbackSeed.comment,
    });

    if (barter.senderId.toString() === fromUser._id.toString()) {
      barter.feedbackGiven.sender = true;
    }

    if (barter.receiverId.toString() === fromUser._id.toString()) {
      barter.feedbackGiven.receiver = true;
    }

    await barter.save();
  }

  await recalculateUserRatings();

  console.log('Seed complete.');
  console.log(`Users: ${await User.countDocuments()}`);
  console.log(`Skills: ${await Skill.countDocuments()}`);
  console.log(`Barter Requests: ${await BarterRequest.countDocuments()}`);
  console.log(`Feedback entries: ${await Feedback.countDocuments()}`);
  console.log('Login with any seeded email and password: password123');
};

run()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
