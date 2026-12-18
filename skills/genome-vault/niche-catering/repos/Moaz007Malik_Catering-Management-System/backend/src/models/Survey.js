import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ['text', 'single_choice', 'multiple_choice', 'rating', 'nps', 'emoji_feedback'], required: true },
    text: { type: String, required: true },
    required: { type: Boolean, default: false },
    options: [{ type: String }],
    scale: { min: Number, max: Number },
  },
  { _id: false }
);

const surveySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    templateId: { type: String, default: '' },
    questions: [questionSchema],
    status: { type: String, enum: ['draft', 'active', 'closed'], default: 'draft' },
    startDate: { type: Date },
    endDate: { type: Date },
    isAnonymous: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Survey', surveySchema);
