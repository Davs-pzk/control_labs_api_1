import { NextFunction, Request, Response } from 'express';
import { IChangeRoomStatusDTO, ICreateRoomDTO, IUpdateRoomDTO, RoomStatus } from '../DTOs/room.dto';

const ROOM_STATUSES: readonly RoomStatus[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'INACTIVO'
];

const MAX_NAME_LENGTH = 100;
const MAX_BLOCK_LENGTH = 50;

const isStatus = (value: unknown): value is RoomStatus =>
  typeof value === 'string' && ROOM_STATUSES.includes(value as RoomStatus);

const isText = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' &&
  value.trim() !== '' &&
  value.trim().length <= maxLength;

const isCapacity = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

const isCreateRoomDTO = (
  value: unknown
): value is ICreateRoomDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const room = value as Record<string, unknown>;
  const allowedFields = new Set(['nombre', 'bloque', 'capacidadPcs']);

  return (
    Object.keys(room).length === 3 &&
    Object.keys(room).every((key) => allowedFields.has(key)) &&
    isText(room.nombre, MAX_NAME_LENGTH) &&
    isText(room.bloque, MAX_BLOCK_LENGTH) &&
    isCapacity(room.capacidadPcs)
  );
};

const isUpdateRoomDTO = (
  value: unknown
): value is IUpdateRoomDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const room = value as Record<string, unknown>;
  const allowedFields = new Set(['nombre', 'bloque', 'capacidadPcs']);
  const keys = Object.keys(room);

  return (
    keys.length > 0 &&
    keys.every((key) => allowedFields.has(key)) &&
    (room.nombre === undefined || isText(room.nombre, MAX_NAME_LENGTH)) &&
    (room.bloque === undefined || isText(room.bloque, MAX_BLOCK_LENGTH)) &&
    (room.capacidadPcs === undefined || isCapacity(room.capacidadPcs))
  );
};

const isChangeRoomStatusDTO = (
  value: unknown
): value is IChangeRoomStatusDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const room = value as Record<string, unknown>;

  return Object.keys(room).length === 1 && isStatus(room.estado);
};

const reject = (res: Response, error: string): void => {
  res.status(400).json({
    success: false,
    error
  });
};

export const validateRoomPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isCreateRoomDTO(req.body)) {
    reject(res, 'Datos del ambiente inválidos.');
    return;
  }

  next();
};

export const validateRoomUpdatePayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isUpdateRoomDTO(req.body)) {
    reject(res, 'Datos de actualización del ambiente inválidos.');
    return;
  }

  next();
};

export const validateRoomStatusPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isChangeRoomStatusDTO(req.body)) {
    reject(res, 'El estado del ambiente es inválido.');
    return;
  }

  next();
};

export const validateRoomFilters = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const allowedFields = new Set(['nombre', 'bloque', 'estado']);
  const { nombre, bloque, estado } = req.query;
  const isSingleString = (value: unknown): value is string =>
    typeof value === 'string';

  const valid =
    Object.keys(req.query).every((key) => allowedFields.has(key)) &&
    (nombre === undefined ||
      (isSingleString(nombre) && isText(nombre, MAX_NAME_LENGTH))) &&
    (bloque === undefined ||
      (isSingleString(bloque) && isText(bloque, MAX_BLOCK_LENGTH))) &&
    (estado === undefined ||
      (isSingleString(estado) && isStatus(estado)));

  if (!valid) {
    reject(res, 'Filtros del ambiente inválidos.');
    return;
  }

  next();
};

export const validateRoomIdParam = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!UUID_PATTERN.test(String(req.params.id))) {
    reject(res, 'El identificador del ambiente debe ser un UUID válido.');
    return;
  }

  next();
};
