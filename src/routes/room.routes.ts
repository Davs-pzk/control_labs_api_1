import { Router } from 'express';
import { RoomController } from '../controllers/room.controller';
import { validateRoomFilters, validateRoomIdParam, validateRoomPayload, validateRoomStatusPayload, validateRoomUpdatePayload } from '../middlewares/validateRoom.middleware';

const router = Router();

router.get('/', validateRoomFilters, RoomController.list);
router.post('/', validateRoomPayload, RoomController.create);
router.get('/:id', validateRoomIdParam,RoomController.getById);
router.patch('/:id/status', validateRoomIdParam,validateRoomStatusPayload,RoomController.updateStatus);
router.patch('/:id', validateRoomIdParam,validateRoomUpdatePayload,RoomController.updatePartial);

export default router;