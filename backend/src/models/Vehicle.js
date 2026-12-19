import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  registrationNumber: { type: String, required: true, trim: true, uppercase: true, maxlength: 20 },
  vehicleType: { type: String, required: true, enum: ['car', 'bike', 'scooter', 'other'] },
  nickname: { type: String, trim: true, maxlength: 60, default: '' }
}, { timestamps: true });

vehicleSchema.index({ userId: 1, registrationNumber: 1 }, { unique: true });
export default mongoose.model('Vehicle', vehicleSchema);
