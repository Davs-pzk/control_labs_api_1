import { Router } from 'express';
import { RoomController } from '../controllers/room.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validateRoomFilters, validateRoomIdParam, validateRoomPayload, validateRoomStatusPayload, validateRoomUpdatePayload } from '../middlewares/validateRoom.middleware';

const router = Router();

router.use(authenticate);
router.get('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateRoomFilters, RoomController.list);
router.post('/', authorize('ADMIN'), validateRoomPayload, RoomController.create);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateRoomIdParam, RoomController.getById);
router.patch('/:id/status', authorize('ADMIN'), validateRoomIdParam, validateRoomStatusPayload, RoomController.updateStatus);
router.patch('/:id', authorize('ADMIN'), validateRoomIdParam, validateRoomUpdatePayload, RoomController.updatePartial);

export default router;