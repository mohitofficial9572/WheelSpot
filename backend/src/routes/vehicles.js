import { Router } from 'express';
import { z } from 'zod';
import Vehicle from '../models/Vehicle.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, allowRoles('driver', 'owner'));
const vehicleInput = z.object({
  registrationNumber: z.string().trim().min(2).max(20),
  vehicleType: z.enum(['car', 'bike', 'scooter', 'other']),
  nickname: z.string().trim().max(60).optional().default('')
});

router.get('/', async (req, res, next) => {
  try { res.json({ data: await Vehicle.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean() }); }
  catch (error) { next(error); }
});
router.post('/', async (req, res, next) => {
  try {
    const input = vehicleInput.parse(req.body);
    const vehicle = await Vehicle.create({ ...input, registrationNumber: input.registrationNumber.toUpperCase(), userId: req.user.id });
    res.status(201).json({ data: vehicle, message: 'Vehicle added.' });
  } catch (error) { next(error); }
});
router.patch('/:id', async (req, res, next) => {
  try {
    const input = vehicleInput.partial().parse(req.body);
    if (input.registrationNumber) input.registrationNumber = input.registrationNumber.toUpperCase();
    const vehicle = await Vehicle.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { $set: input }, { new: true, runValidators: true });
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found.' });
    res.json({ data: vehicle, message: 'Vehicle updated.' });
  } catch (error) { next(error); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found.' });
    res.json({ message: 'Vehicle removed.' });
  } catch (error) { next(error); }
});
export default router;
