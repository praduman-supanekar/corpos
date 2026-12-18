import mongoose from 'mongoose';

const stationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, default: '' },
    menuItems: [{ type: mongoose.Schema.Types.ObjectId }],
    isActive: { type: Boolean, default: true },
    avgPrepTime: { type: Number, default: 10 },
    currentQueue: { type: Number, default: 0 },
    maxQueueSize: { type: Number, default: 20 },
  },
  { timestamps: true }
);

export default mongoose.model('Station', stationSchema);
