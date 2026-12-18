import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    value: { type: mongoose.Schema.Types.Mixed },
  },
  { _id: false }
);

const surveyResponseSchema = new mongoose.Schema(
  {
    surveyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Survey', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    answers: [answerSchema],
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

surveyResponseSchema.index({ surveyId: 1, submittedAt: -1 });

export default mongoose.model('SurveyResponse', surveyResponseSchema);
