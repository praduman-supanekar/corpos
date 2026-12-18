import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicleType: { type: String, default: 'car' },
    vehicleNumber: { type: String, default: '' },
    phone: { type: String, default: '' },
    isAvailable: { type: Boolean, default: true },
    currentLocation: {
      lat: Number,
      lng: Number,
      updatedAt: Date,
    },
    activeOrders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
    rating: { type: Number, default: 5, min: 0, max: 5 },
    totalDeliveries: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Driver', driverSchema);
