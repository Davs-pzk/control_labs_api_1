import { Router } from 'express';
import { IncidentController } from '../controllers/incident.controller';
import { validateIncidentFilters, validateIncidentIdParam, validateIncidentPayload, validateIncidentStatusPayload } from '../middlewares/validateIncident.middleware';

const router = Router();

router.post('/',validateIncidentPayload,IncidentController.createIncident);
router.get('/',validateIncidentFilters,IncidentController.getIncidents);
router.get('/:id',validateIncidentIdParam,IncidentController.getIncidentById);
router.patch('/:id/status',validateIncidentIdParam,validateIncidentStatusPayload,IncidentController.updateIncidentStatus);

export default router;