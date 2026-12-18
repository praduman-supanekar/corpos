import mongoose from 'mongoose';

const contentItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['daily_menu', 'announcement', 'etiquette', 'survey', 'promotion', 'emergency'],
      required: true,
    },
    title: { type: String, required: true },
    content: { type: mongoose.Schema.Types.Mixed },
    duration: { type: Number, default: 30 },
    priority: { type: Number, default: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const loungeScreenSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, default: '' },
    playlist: [contentItemSchema],
    rotationInterval: { type: Number, default: 30 },
    isActive: { type: Boolean, default: true },
    lastUpdated: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('LoungeScreen', loungeScreenSchema);
