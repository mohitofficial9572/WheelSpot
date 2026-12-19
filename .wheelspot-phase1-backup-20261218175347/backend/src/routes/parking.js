import { Router } from 'express';
import { z } from 'zod';
import ParkingLocation from '../models/ParkingLocation.js';
import { demoLocations } from '../utils/demoData.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
const router = Router();
const view = (p) => ({ ...p, coordinates: p.location?.coordinates || p.coordinates, owner: p.owner?.name || undefined });
router.get('/', async (req, res, next) => {
  try {
    const { q = '', area = '', vehicle = '', sort = 'nearest', minAvailability = '' } = req.query;
    const regex = new RegExp(String(q || area).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const db = await ParkingLocation.find({ approvalStatus: 'approved', isDemo: false }).limit(100).lean();
    let rows = [...demoLocations, ...db.map(view)];
    if (q || area) rows = rows.filter(p => regex.test(`${p.name} ${p.address} ${p.description || ''}`));
    if (vehicle) rows = rows.filter(p => p.allowedVehicleTypes?.includes(vehicle));
    if (minAvailability !== '') rows = rows.filter(p => Number(p.availability || 0) >= Number(minAvailability));
    if (sort === 'availability') rows.sort((a,b) => (b.availability||0)-(a.availability||0));
    if (sort === 'price') rows.sort((a,b) => String(a.pricing).localeCompare(String(b.pricing)));
    res.json({ data: rows, source: 'backend API', note: 'Sample locations are illustrative and unverified.' });
  } catch (e) { next(e); }
});
router.get('/nearby', async (req, res, next) => { try { const rows = await ParkingLocation.find({ approvalStatus: 'approved', isDemo: false, location: { $near: { $geometry: { type: 'Point', coordinates: [Number(req.query.lng), Number(req.query.lat)] }, $maxDistance: 5000 } } }).limit(50).lean(); res.json({ data: rows.map(view) }); } catch (e) { next(e); } });
router.get('/:id/slots', (req, res) => res.json({ data: [], message: 'Individual slot management is planned for the next phase. No reservation or slot allocation is available.' }));
router.get('/:id', async (req, res, next) => { try { const demo = demoLocations.find(p => p._id === req.params.id); if (demo) return res.json({ data: demo }); const p = await ParkingLocation.findOne({ _id: req.params.id, approvalStatus: 'approved', isDemo: false }).lean(); if (!p) return res.status(404).json({ message: 'Parking location not found.' }); res.json({ data: view(p) }); } catch (e) { next(e); } });
router.post('/', requireAuth, allowRoles('owner'), async (req, res, next) => {
  try {
    const d = z.object({ name: z.string().min(2).max(120), address: z.string().min(5).max(400), description: z.string().max(2000).optional(), lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), capacity: z.number().int().min(0), allowedVehicleTypes: z.array(z.enum(['car','bike','scooter','other'])).default([]), operatingHours: z.string().max(200).optional(), pricing: z.string().max(200).optional(), photos: z.array(z.string().url()).max(5).optional() }).parse(req.body);
    const p = await ParkingLocation.create({ owner: req.user.id, name: d.name, address: d.address, description: d.description, location: { type: 'Point', coordinates: [d.lng, d.lat] }, capacity: d.capacity, allowedVehicleTypes: d.allowedVehicleTypes, operatingHours: d.operatingHours, pricing: d.pricing, photos: d.photos, approvalStatus: 'pending', verificationStatus: 'Verification Pending' });
    res.status(201).json({ data: view(p.toObject()), message: 'Submission received and awaiting administrator review.' });
  } catch (e) { next(e); }
});
export default router;
