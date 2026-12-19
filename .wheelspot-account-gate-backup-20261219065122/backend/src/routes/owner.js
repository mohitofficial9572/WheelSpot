import { Router } from 'express';
import { z } from 'zod';
import ParkingLocation from '../models/ParkingLocation.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, allowRoles('owner'));
const editSchema = z.object({
  name: z.string().trim().min(2).max(120),
  address: z.string().trim().min(5).max(400),
  description: z.string().max(2000).optional().default(''),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  capacity: z.number().int().min(0),
  allowedVehicleTypes: z.array(z.enum(['car', 'bike', 'scooter', 'other'])).max(4),
  operatingHours: z.string().max(200).optional().default('Not provided'),
  pricing: z.string().max(200).optional().default('Not provided'),
  photos: z.array(z.string().url()).max(5).optional().default([]),
  authorizationDocuments: z.array(z.string().url()).max(5).optional().default([])
});

router.get('/locations', async (req, res, next) => {
  try { res.json({ data: await ParkingLocation.find({ owner: req.user.id }).sort({ createdAt: -1 }).lean() }); }
  catch (error) { next(error); }
});
router.get('/dashboard', async (req, res, next) => {
  try {
    const locations = await ParkingLocation.find({ owner: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({ data: {
      totalLocations: locations.length,
      totalCapacity: locations.reduce((sum, p) => sum + p.capacity, 0),
      pending: locations.filter(p => p.approvalStatus === 'pending').length,
      approved: locations.filter(p => p.approvalStatus === 'approved').length,
      locations
    } });
  } catch (error) { next(error); }
});
router.patch('/locations/:id', async (req, res, next) => {
  try {
    const input = editSchema.parse(req.body);
    const location = await ParkingLocation.findOne({ _id: req.params.id, owner: req.user.id, isDemo: false });
    if (!location) return res.status(404).json({ message: 'Your submitted location was not found.' });
    location.name = input.name;
    location.address = input.address;
    location.description = input.description;
    location.location = { type: 'Point', coordinates: [input.lng, input.lat] };
    location.capacity = input.capacity;
    location.allowedVehicleTypes = input.allowedVehicleTypes;
    location.operatingHours = input.operatingHours;
    location.pricing = input.pricing;
    location.photos = input.photos;
    location.authorizationDocuments = input.authorizationDocuments;
    location.approvalStatus = 'pending';
    location.verificationStatus = 'Verification Pending';
    location.reviewedBy = undefined;
    location.reviewedAt = undefined;
    location.rejectionReason = '';
    await location.save();
    res.json({ data: location, message: 'Changes saved. The location is pending administrator review again.' });
  } catch (error) { next(error); }
});
export default router;
