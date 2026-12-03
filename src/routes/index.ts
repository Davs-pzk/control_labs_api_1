import { Router } from 'express';
import authRoutes from './auth.routes';
import equipmentRoutes from './equipment.routes';
import incidentRoutes from './incident.routes';
import loanRoutes from './loan.routes';
import roomRoutes from './room.routes';
import userRoutes from './user.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/loans', loanRoutes);
router.use('/incidents', incidentRoutes);
router.use('/users', userRoutes);
router.use('/rooms', roomRoutes);
router.use('/equipment', equipmentRoutes);

export default router;
