
import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment.controller';
import {
  validateEquipmentFilters,
  validateEquipmentIdParam,
  validateEquipmentPayload,
  validateEquipmentUpdatePayload
} from '../middlewares/validateEquipment.middleware';

const router = Router();

router.post(
  '/',
  validateEquipmentPayload,
  EquipmentController.create
);

router.get(
  '/',
  validateEquipmentFilters,
  EquipmentController.list
);

router.get(
  '/:id',
  validateEquipmentIdParam,
  EquipmentController.getById
);

router.patch(
  '/:id',
  validateEquipmentIdParam,
  validateEquipmentUpdatePayload,
  EquipmentController.updatePartial
);

export default router;