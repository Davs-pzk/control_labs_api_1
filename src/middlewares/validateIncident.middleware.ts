import {
  NextFunction,
  Request,
  Response
} from 'express';

import {
  IncidentPriority,
  IncidentStatus,
  ICreateIncidentDTO
} from '../DTOs/incident.dto';

const INCIDENT_PRIORITIES: readonly IncidentPriority[] = [
  'BAJA',
  'MEDIA',
  'ALTA'
];

const INCIDENT_STATUSES: readonly IncidentStatus[] = [
  'PENDIENTE',
  'EN_PROCESO',
  'RESUELTA'
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_DESCRIPTION_LENGTH = 2000;

const isUuid = (
  value: unknown
): value is string =>
  typeof value === 'string' &&
  UUID_PATTERN.test(value);

const isPriority = (
  value: unknown
): value is IncidentPriority =>
  typeof value === 'string' &&
  INCIDENT_PRIORITIES.includes(
    value as IncidentPriority
  );

const isStatus = (
  value: unknown
): value is IncidentStatus =>
  typeof value === 'string' &&
  INCIDENT_STATUSES.includes(
    value as IncidentStatus
  );

const isCreateIncidentDTO = (
  value: unknown
): value is ICreateIncidentDTO => {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const incident = value as Record<string, unknown>;

  const allowedFields = new Set([
    'equipmentId',
    'reportedBy',
    'descripcion',
    'prioridad'
  ]);

  return (
    Object.keys(incident).every((key) =>
      allowedFields.has(key)
    ) &&
    isUuid(incident.equipmentId) &&
    isUuid(incident.reportedBy) &&
    typeof incident.descripcion === 'string' &&
    incident.descripcion.trim() !== '' &&
    incident.descripcion.trim().length <=
      MAX_DESCRIPTION_LENGTH &&
    isPriority(incident.prioridad)
  );
};

const reject = (
  res: Response,
  error: string
): void => {
  res.status(400).json({
    success: false,
    error
  });
};

export const validateIncidentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isCreateIncidentDTO(req.body)) {
    reject(res, 'Datos del incidente inválidos.');
    return;
  }

  next();
};

export const validateIncidentStatusPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body = req.body as Record<string, unknown>;

  if (
    typeof body !== 'object' ||
    body === null ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1 ||
    body.estado === undefined ||
    !isStatus(body.estado)
  ) {
    reject(
      res,
      'El estado debe ser EN_PROCESO o RESUELTA.'
    );
    return;
  }

  next();
};

export const validateIncidentFilters = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const allowedFields = new Set([
    'equipmentId',
    'reportedBy',
    'prioridad',
    'estado'
  ]);

  const {
    equipmentId,
    reportedBy,
    prioridad,
    estado
  } = req.query;

  const isSingleString = (
    value: unknown
  ): value is string =>
    typeof value === 'string';

  const valid =
    Object.keys(req.query).every((key) =>
      allowedFields.has(key)
    ) &&
    (
      equipmentId === undefined ||
      isSingleString(equipmentId)
    ) &&
    (
      reportedBy === undefined ||
      isSingleString(reportedBy)
    ) &&
    (
      prioridad === undefined ||
      isSingleString(prioridad)
    ) &&
    (
      estado === undefined ||
      isSingleString(estado)
    ) &&
    (
      equipmentId === undefined ||
      isUuid(equipmentId)
    ) &&
    (
      reportedBy === undefined ||
      isUuid(reportedBy)
    ) &&
    (
      prioridad === undefined ||
      isPriority(prioridad)
    ) &&
    (
      estado === undefined ||
      isStatus(estado)
    );

  if (!valid) {
    reject(
      res,
      'Filtros del incidente inválidos.'
    );
    return;
  }

  next();
};

export const validateIncidentIdParam = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    reject(
      res,
      'El identificador del incidente debe ser un entero positivo.'
    );
    return;
  }

  next();
};