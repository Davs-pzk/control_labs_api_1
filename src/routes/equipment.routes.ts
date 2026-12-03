
import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateEquipmentFilters,
  validateEquipmentIdParam,
  validateEquipmentPayload,
  validateEquipmentUpdatePayload
} from '../middlewares/validateEquipment.middleware';

const router = Router();

router.use(authenticate);
router.post(
  '/',
  authorize('ADMIN'),
  validateEquipmentPayload,
  EquipmentController.create
);

router.get(
  '/',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateEquipmentFilters,
  EquipmentController.list
);

router.get(
  '/:id',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validateEquipmentIdParam,
  EquipmentController.getById
);

router.patch(
  '/:id',
  authorize('ADMIN'),
  validateEquipmentIdParam,
  validateEquipmentUpdatePayload,
  EquipmentController.updatePartial
);

export default router;