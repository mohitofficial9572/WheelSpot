import { Router } from 'express';
import { z } from 'zod';
import ParkingLocation from '../models/ParkingLocation.js';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, allowRoles('admin'));

router.get('/dashboard', async (req, res, next) => {
  try {
    const [totalUsers, totalOwners, locations] = await Promise.all([
      User.countDocuments(), User.countDocuments({ role: 'owner' }), ParkingLocation.find({ isDemo: false }).lean()
    ]);
    res.json({ data: {
      totalUsers, totalOwners, totalSubmitted: locations.length,
      approved: locations.filter(x => x.approvalStatus === 'approved').length,
      pending: locations.filter(x => x.approvalStatus === 'pending').length,
      rejected: locations.filter(x => x.approvalStatus === 'rejected').length,
      totalCapacity: locations.reduce((sum, x) => sum + x.capacity, 0)
    } });
  } catch (error) { next(error); }
});
router.get('/parking', async (req, res, next) => {
  try { res.json({ data: await ParkingLocation.find({ isDemo: false }).populate('owner', 'name email').sort({ createdAt: -1 }).lean() }); }
  catch (error) { next(error); }
});
router.patch('/parking/:id/:action', async (req, res, next) => {
  try {
    const statuses = { approve: 'approved', reject: 'rejected', suspend: 'suspended', reinstate: 'pending' };
    const status = statuses[req.params.action];
    if (!status) return res.status(400).json({ message: 'Unsupported review action.' });
    const reason = z.string().max(1000).optional().parse(req.body?.reason);
    const location = await ParkingLocation.findOne({ _id: req.params.id, isDemo: false });
    if (!location) return res.status(404).json({ message: 'Submitted location not found.' });
    location.approvalStatus = status;
    location.verificationStatus = status === 'approved' ? 'Admin Reviewed' : status === 'rejected' ? 'Rejected by Admin' : status === 'suspended' ? 'Suspended by Admin' : 'Verification Pending';
    location.reviewedBy = req.user.id;
    location.reviewedAt = new Date();
    location.rejectionReason = status === 'rejected' ? (reason || '') : '';
    await location.save();
    await AuditLog.create({ actor: req.user.id, action: `parking_${status}`, targetType: 'parkingLocation', targetId: location.id, details: { reason: reason || '' } });
    res.json({ data: location, message: `Location marked ${status}.` });
  } catch (error) { next(error); }
});
router.get('/users', async (req, res, next) => {
  try { res.json({ data: await User.find().select('name email phone role status createdAt').sort({ createdAt: -1 }).lean() }); }
  catch (error) { next(error); }
});
router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const { status } = z.object({ status: z.enum(['active', 'suspended']) }).parse(req.body);
    if (String(req.user.id) === req.params.id) return res.status(400).json({ message: 'You cannot change your own account status.' });
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') return res.status(404).json({ message: 'Manageable user not found.' });
    const previous = user.status;
    user.status = status;
    await user.save();
    await AuditLog.create({ actor: req.user.id, action: `user_${status}`, targetType: 'user', targetId: user.id, details: { previousStatus: previous, email: user.email } });
    res.json({ data: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status }, message: `Account marked ${status}.` });
  } catch (error) { next(error); }
});
router.patch('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = z.object({ role: z.enum(['driver', 'owner']) }).parse(req.body);
    if (String(req.user.id) === req.params.id) return res.status(400).json({ message: 'You cannot change your own role.' });
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') return res.status(404).json({ message: 'Manageable user not found.' });
    const previous = user.role;
    user.role = role;
    await user.save();
    await AuditLog.create({ actor: req.user.id, action: 'user_role_changed', targetType: 'user', targetId: user.id, details: { previousRole: previous, role } });
    res.json({ data: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status }, message: 'Role updated.' });
  } catch (error) { next(error); }
});
router.get('/audit-logs', async (req, res, next) => {
  try { res.json({ data: await AuditLog.find().populate('actor', 'name email').sort({ createdAt: -1 }).limit(50).lean() }); }
  catch (error) { next(error); }
});
export default router;
