import mongoose from 'mongoose';

const barterRequestSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skillOfferedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    skillRequestedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    message: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Message cannot exceed 300 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
      index: true,
    },
    feedbackGiven: {
      sender: {
        type: Boolean,
        default: false,
      },
      receiver: {
        type: Boolean,
        default: false,
      },
    },
  },
  { timestamps: true }
);

barterRequestSchema.index(
  { senderId: 1, receiverId: 1, status: 1 },
  { partialFilterExpression: { status: 'pending' } }
);

const BarterRequest = mongoose.model('BarterRequest', barterRequestSchema);

export default BarterRequest;
