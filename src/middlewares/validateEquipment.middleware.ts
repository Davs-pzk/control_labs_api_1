
import { NextFunction, Request, Response } from 'express';
import {
  EquipmentStatus,
  EquipmentType,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../DTOs/equipment.dto';

const EQUIPMENT_TYPES: readonly EquipmentType[] = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
];

const EQUIPMENT_STATUSES: readonly EquipmentStatus[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'FUERA_DE_SERVICIO'
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_PLATE_LENGTH = 50;
const MAX_ASSET_CODE_LENGTH = 100;

const isUuid = (value: unknown): value is string =>
  typeof value === 'string' &&
  UUID_PATTERN.test(value);

const isType = (value: unknown): value is EquipmentType =>
  typeof value === 'string' &&
  EQUIPMENT_TYPES.includes(value as EquipmentType);

const isStatus = (value: unknown): value is EquipmentStatus =>
  typeof value === 'string' &&
  EQUIPMENT_STATUSES.includes(value as EquipmentStatus);

const isText = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' &&
  value.trim() !== '' &&
  value.trim().length <= maxLength;

const isCreateEquipmentDTO = (
  value: unknown
): value is ICreateEquipmentDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const equipment = value as Record<string, unknown>;
  const allowedFields = new Set([
    'placaSena',
    'codigoActivo',
    'tipo',
    'roomId'
  ]);

  return (
    Object.keys(equipment).length === 4 &&
    Object.keys(equipment).every((key) => allowedFields.has(key)) &&
    isText(equipment.placaSena, MAX_PLATE_LENGTH) &&
    isText(equipment.codigoActivo, MAX_ASSET_CODE_LENGTH) &&
    isType(equipment.tipo) &&
    isUuid(equipment.roomId)
  );
};

const isUpdateEquipmentDTO = (
  value: unknown
): value is IUpdateEquipmentDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const equipment = value as Record<string, unknown>;
  const allowedFields = new Set([
    'placaSena',
    'codigoActivo',
    'tipo',
    'roomId',
    'estado'
  ]);
  const keys = Object.keys(equipment);

  return (
    keys.length > 0 &&
    keys.every((key) => allowedFields.has(key)) &&
    (equipment.placaSena === undefined ||
      isText(equipment.placaSena, MAX_PLATE_LENGTH)) &&
    (equipment.codigoActivo === undefined ||
      isText(equipment.codigoActivo, MAX_ASSET_CODE_LENGTH)) &&
    (equipment.tipo === undefined || isType(equipment.tipo)) &&
    (equipment.roomId === undefined || isUuid(equipment.roomId)) &&
    (equipment.estado === undefined || isStatus(equipment.estado))
  );
};

const reject = (res: Response, error: string): void => {
  res.status(400).json({
    success: false,
    error
  });
};

export const validateEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isCreateEquipmentDTO(req.body)) {
    reject(res, 'Datos del equipo inválidos.');
    return;
  }

  next();
};

export const validateEquipmentUpdatePayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isUpdateEquipmentDTO(req.body)) {
    reject(res, 'Datos de actualización del equipo inválidos.');
    return;
  }

  next();
};

export const validateEquipmentFilters = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const allowedFields = new Set(['roomId', 'tipo', 'estado']);
  const { roomId, tipo, estado } = req.query;
  const isSingleString = (value: unknown): value is string =>
    typeof value === 'string';

  const valid =
    Object.keys(req.query).every((key) => allowedFields.has(key)) &&
    (roomId === undefined || (isSingleString(roomId) && isUuid(roomId))) &&
    (tipo === undefined || (isSingleString(tipo) && isType(tipo))) &&
    (estado === undefined || (isSingleString(estado) && isStatus(estado)));

  if (!valid) {
    reject(res, 'Filtros del equipo inválidos.');
    return;
  }

  next();
};

export const validateEquipmentIdParam = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!UUID_PATTERN.test(String(req.params.id))) {
    reject(res, 'El identificador del equipo debe ser un UUID válido.');
    return;
  }

  next();
};
