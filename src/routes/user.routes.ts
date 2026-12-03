import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validateUserActivePayload, validateUserFilters, validateUserIdParam, validateUserPayload, validateUserUpdatePayload } from '../middlewares/validateUser.middleware';

const router = Router();

router.use(authenticate, authorize('ADMIN'));
router.get('/', validateUserFilters, UserController.list);
router.post('/', validateUserPayload, UserController.create);
router.get('/:id', validateUserIdParam, UserController.getById);
router.patch('/:id/active', validateUserIdParam, validateUserActivePayload, UserController.updateActive);
router.patch('/:id', validateUserIdParam, validateUserUpdatePayload, UserController.updatePartial);

export default router;