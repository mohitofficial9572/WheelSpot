import mongoose from 'mongoose';

const geoPointSchema = new mongoose.Schema({
  type: { type: String, enum: ['Point'], default: 'Point' },
  coordinates: { type: [Number], required: true }
}, { _id: false });

const parkingSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  address: { type: String, required: true, trim: true, maxlength: 400 },
  description: { type: String, default: '', maxlength: 2000 },
  location: { type: geoPointSchema, required: true },
  entryCoordinates: { type: geoPointSchema },
  exitCoordinates: { type: geoPointSchema },
  photos: [{ type: String, maxlength: 1000 }],
  authorizationDocuments: [{ type: String, maxlength: 1000 }],
  capacity: { type: Number, min: 0, default: 0 },
  allowedVehicleTypes: [{ type: String, enum: ['car', 'bike', 'scooter', 'other'] }],
  operatingHours: { type: String, default: 'Not provided' },
  pricing: { type: String, default: 'Not provided' },
  approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending', index: true },
  isDemo: { type: Boolean, default: false },
  availability: { type: Number, min: 0, default: 0 },
  availabilityUpdatedAt: { type: Date, default: Date.now },
  verificationStatus: { type: String, default: 'Verification Pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: { type: Date },
  rejectionReason: { type: String, maxlength: 1000, default: '' }
}, { timestamps: true });

parkingSchema.index({ location: '2dsphere' });
export default mongoose.model('ParkingLocation', parkingSchema);
