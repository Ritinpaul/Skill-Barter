import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skillName: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [80, 'Skill name too long'],
    },
    skillNameNormalized: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      select: false,
    },
    type: {
      type: String,
      enum: ['offer', 'want'],
      required: true,
    },
    category: {
      type: String,
      enum: [
        'Programming',
        'Design',
        'Data Science',
        'Marketing',
        'Music',
        'Language',
        'Photography',
        'Writing',
        'Other',
      ],
      default: 'Other',
    },
    proficiencyLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    description: {
      type: String,
      default: '',
      maxlength: [200, 'Description too long'],
    },
  },
  { timestamps: true }
);

skillSchema.pre('validate', function normalizeSkillName() {
  if (this.skillName) {
    this.skillName = this.skillName.trim();
    this.skillNameNormalized = this.skillName.toLowerCase();
  }
});

skillSchema.index({ userId: 1, skillNameNormalized: 1, type: 1 }, { unique: true });

const Skill = mongoose.model('Skill', skillSchema);

export default Skill;