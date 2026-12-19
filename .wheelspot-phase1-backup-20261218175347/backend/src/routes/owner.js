import { Router } from 'express';
import ParkingLocation from '../models/ParkingLocation.js';
import { requireAuth, allowRoles } from '../middleware/auth.js';
const router = Router(); router.use(requireAuth, allowRoles('owner'));
router.get('/locations', async (req,res,next)=>{ try { res.json({ data: await ParkingLocation.find({ owner:req.user.id }).sort({createdAt:-1}).lean() }); } catch(e){next(e);} });
router.get('/dashboard', async (req,res,next)=>{ try { const locations=await ParkingLocation.find({owner:req.user.id}).lean(); res.json({ data:{ totalLocations:locations.length,totalCapacity:locations.reduce((n,p)=>n+p.capacity,0),pending:locations.filter(p=>p.approvalStatus==='pending').length,approved:locations.filter(p=>p.approvalStatus==='approved').length,locations } }); } catch(e){next(e);} });
router.patch('/locations/:id', async (req,res,next)=>{ try { const p=await ParkingLocation.findOneAndUpdate({ _id:req.params.id,owner:req.user.id,approvalStatus:{ $ne:'approved' } },{ $set:{ name:req.body.name,address:req.body.address,description:req.body.description } },{new:true,runValidators:true}); if(!p)return res.status(404).json({message:'Editable pending location not found.'}); res.json({data:p}); } catch(e){next(e);} });
export default router;
