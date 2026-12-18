import mongoose from 'mongoose';

const queueEntrySchema = new mongoose.Schema(
  {
    stationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Station', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    position: { type: Number, required: true },
    status: { type: String, enum: ['waiting', 'preparing', 'ready', 'completed', 'cancelled'], default: 'waiting' },
    estimatedWait: { type: Number, default: 0 },
    joinedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

queueEntrySchema.index({ stationId: 1, status: 1, position: 1 });

export default mongoose.model('QueueEntry', queueEntrySchema);
