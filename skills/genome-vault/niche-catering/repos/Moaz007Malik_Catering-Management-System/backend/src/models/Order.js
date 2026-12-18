import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: String },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, default: 0 },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'in_transit', 'delivered', 'cancelled'],
      default: 'pending',
    },
    statusHistory: [statusHistorySchema],
    orderType: { type: String, enum: ['delivery', 'pickup', 'station', 'qr'], default: 'delivery' },
    scheduledAt: { type: Date },
    pickupTime: { type: Date },
    deliveryAddress: { type: String, default: '' },
    location: { type: String, default: '' },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    totalAmount: { type: Number, default: 0 },
    notes: { type: String, default: '' },
    trackingLocation: {
      lat: Number,
      lng: Number,
      updatedAt: Date,
    },
    qrCode: { type: String, default: '' },
    stationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Station' },
  },
  { timestamps: true }
);

orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('Order', orderSchema);
