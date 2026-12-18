import mongoose from 'mongoose';

const wasteRecordSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['preparation', 'overproduction', 'spoilage', 'plate_waste', 'expired_inventory'],
      required: true,
    },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'kg' },
    cost: { type: Number, default: 0 },
    location: { type: String, required: true },
    kitchen: { type: String, default: '' },
    description: { type: String, default: '' },
    aiClassification: { type: String, default: '' },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    recordedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

wasteRecordSchema.index({ recordedAt: -1 });
wasteRecordSchema.index({ category: 1, recordedAt: -1 });

export default mongoose.model('WasteRecord', wasteRecordSchema);
