import mongoose from 'mongoose';

const cardScanLogSchema = new mongoose.Schema(
  {
    cardId: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    mealType: { type: String, enum: ['breakfast', 'lunch', 'dinner'], required: true },
    location: { type: String, required: true },
    department: { type: String },
    scannedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

cardScanLogSchema.index({ scannedAt: -1 });
cardScanLogSchema.index({ mealType: 1, scannedAt: -1 });
cardScanLogSchema.index({ department: 1, scannedAt: -1 });

export default mongoose.model('CardScanLog', cardScanLogSchema);
