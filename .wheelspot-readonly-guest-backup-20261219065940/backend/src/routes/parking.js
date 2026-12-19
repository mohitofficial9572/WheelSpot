import { Router } from 'express';
import { z } from 'zod';
import ParkingLocation from '../models/ParkingLocation.js';
import { demoLocations } from '../utils/demoData.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = Router();
const view = (p) => ({ ...p, coordinates: p.location?.coordinates || p.coordinates, owner: p.owner?.name || undefined });
const distanceKm = (a, b) => {
  const rad = value => value * Math.PI / 180;
  const dLat = rad(b[1] - a[1]), dLng = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { q = '', area = '', vehicle = '', sort = 'name', minAvailability = '', lat, lng } = req.query;
    const queryText = String(q || area).trim();
    const regex = new RegExp(queryText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const db = await ParkingLocation.find({ approvalStatus: 'approved', isDemo: false }).limit(100).lean();
    let rows = [...demoLocations, ...db.map(view)];
    if (queryText) rows = rows.filter(p => regex.test(`${p.name} ${p.address} ${p.description || ''}`));
    if (vehicle) rows = rows.filter(p => p.allowedVehicleTypes?.includes(vehicle));
    if (minAvailability !== '') rows = rows.filter(p => Number(p.availability || 0) >= Number(minAvailability));
    if (sort === 'availability') rows.sort((a, b) => (b.availability || 0) - (a.availability || 0));
    else if (sort === 'nearest' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) {
      const origin = [Number(lng), Number(lat)];
      rows.sort((a, b) => distanceKm(origin, a.coordinates) - distanceKm(origin, b.coordinates));
    } else rows.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    res.json({ data: rows, source: 'backend API', note: 'Sample locations are illustrative and unverified.' });
  } catch (error) { next(error); }
});
router.get('/nearby', requireAuth, async (req, res, next) => {
  try {
    const lng = Number(req.query.lng), lat = Number(req.query.lat), radius = Math.min(Number(req.query.radius) || 5000, 50000);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) return res.status(400).json({ message: 'Valid lat and lng coordinates are required.' });
    const rows = await ParkingLocation.find({ approvalStatus: 'approved', isDemo: false, location: { $near: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: radius } } }).limit(50).lean();
    res.json({ data: rows.map(view) });
  } catch (error) { next(error); }
});
router.get('/:id/slots', requireAuth, (req, res) => res.json({ data: [], message: 'Individual slot management is planned for the next phase. No reservation or slot allocation is available.' }));
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const demo = demoLocations.find(p => p._id === req.params.id);
    if (demo) return res.json({ data: demo });
    const location = await ParkingLocation.findOne({ _id: req.params.id, approvalStatus: 'approved', isDemo: false }).lean();
    if (!location) return res.status(404).json({ message: 'Parking location not found.' });
    res.json({ data: view(location) });
  } catch (error) { next(error); }
});
router.post('/', requireAuth, allowRoles('owner'), async (req, res, next) => {
  try {
    const input = z.object({
      name: z.string().trim().min(2).max(120), address: z.string().trim().min(5).max(400),
      description: z.string().max(2000).optional(), lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180),
      capacity: z.number().int().min(0), allowedVehicleTypes: z.array(z.enum(['car', 'bike', 'scooter', 'other'])).max(4).default([]),
      operatingHours: z.string().max(200).optional(), pricing: z.string().max(200).optional(),
      photos: z.array(z.string().url()).max(5).optional().default([]), authorizationDocuments: z.array(z.string().url()).max(5).optional().default([])
    }).parse(req.body);
    const location = await ParkingLocation.create({
      owner: req.user.id, name: input.name, address: input.address, description: input.description,
      location: { type: 'Point', coordinates: [input.lng, input.lat] }, capacity: input.capacity,
      allowedVehicleTypes: input.allowedVehicleTypes, operatingHours: input.operatingHours, pricing: input.pricing,
      photos: input.photos, authorizationDocuments: input.authorizationDocuments,
      approvalStatus: 'pending', verificationStatus: 'Verification Pending'
    });
    res.status(201).json({ data: view(location.toObject()), message: 'Submission received and awaiting administrator review.' });
  } catch (error) { next(error); }
});
export default router;
