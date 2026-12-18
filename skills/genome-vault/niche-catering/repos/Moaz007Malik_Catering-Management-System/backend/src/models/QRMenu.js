import mongoose from 'mongoose';

const qrMenuSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true, required: true },
    menuId: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu' },
    location: { type: String, required: true },
    language: { type: String, default: 'en' },
    title: { type: String, default: 'Daily Menu' },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date },
    scanCount: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('QRMenu', qrMenuSchema);
