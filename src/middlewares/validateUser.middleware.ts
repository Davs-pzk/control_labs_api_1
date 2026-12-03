import { NextFunction, Request, Response } from 'express';
import { ICreateUserDTO, IUpdateUserDTO, UserRole } from '../DTOs/user.dto';

const USER_ROLES: readonly UserRole[] = [
  'ADMIN',
  'GUARDA',
  'INSTRUCTOR'
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 120;

const isEmail = (value: unknown): value is string =>
  typeof value === 'string' && EMAIL_PATTERN.test(value.trim());

const isRole = (value: unknown): value is UserRole =>
  typeof value === 'string' && USER_ROLES.includes(value as UserRole);

const isName = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.trim() !== '' &&
  value.trim().length <= MAX_NAME_LENGTH;

const isCreateUserDTO = (
  value: unknown
): value is ICreateUserDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const user = value as Record<string, unknown>;
  const allowedFields = new Set(['email', 'nombre', 'rol']);

  return (
    Object.keys(user).length === 3 &&
    Object.keys(user).every((key) => allowedFields.has(key)) &&
    isEmail(user.email) &&
    isName(user.nombre) &&
    isRole(user.rol)
  );
};

const isUpdateUserDTO = (
  value: unknown
): value is IUpdateUserDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const user = value as Record<string, unknown>;
  const allowedFields = new Set(['email', 'nombre']);
  const keys = Object.keys(user);

  return (
    keys.length > 0 &&
    keys.every((key) => allowedFields.has(key)) &&
    (user.email === undefined || isEmail(user.email)) &&
    (user.nombre === undefined || isName(user.nombre))
  );
};

const reject = (res: Response, error: string): void => {
  res.status(400).json({
    success: false,
    error
  });
};

export const validateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isCreateUserDTO(req.body)) {
    res.status(400).json({
      success: false,
      error: 'Datos del usuario inválidos.'
    });
    return;
  }

  next();
};

export const validateUserUpdatePayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isUpdateUserDTO(req.body)) {
    reject(
      res,
      'La actualización debe incluir un email o un nombre válidos.'
    );
    return;
  }

  next();
};

export const validateUserActivePayload = (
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
    typeof body.activo !== 'boolean'
  ) {
    reject(res, 'El campo activo debe ser booleano.');
    return;
  }

  next();
};

export const validateUserFilters = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const allowedFields = new Set(['email', 'rol', 'activo']);
  const { email, rol, activo } = req.query;
  const isSingleString = (value: unknown): value is string =>
    typeof value === 'string';

  const valid =
    Object.keys(req.query).every((key) => allowedFields.has(key)) &&
    (email === undefined || (isSingleString(email) && isEmail(email))) &&
    (rol === undefined || (isSingleString(rol) && isRole(rol))) &&
    (activo === undefined ||
      (isSingleString(activo) && ['true', 'false'].includes(activo)));

  if (!valid) {
    reject(res, 'Filtros del usuario inválidos.');
    return;
  }

  next();
};

export const validateUserIdParam = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!UUID_PATTERN.test(String(req.params.id))) {
    reject(res, 'El identificador del usuario debe ser un UUID válido.');
    return;
  }

  next();
};
