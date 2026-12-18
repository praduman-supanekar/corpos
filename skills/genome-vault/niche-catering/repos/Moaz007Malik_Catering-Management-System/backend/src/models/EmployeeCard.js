import mongoose from 'mongoose';

const employeeCardSchema = new mongoose.Schema(
  {
    cardId: { type: String, required: true, unique: true },
    rfidTag: { type: String, unique: true, sparse: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    department: { type: String, required: true },
    location: { type: String, default: 'main_cafeteria' },
    isActive: { type: Boolean, default: true },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('EmployeeCard', employeeCardSchema);
