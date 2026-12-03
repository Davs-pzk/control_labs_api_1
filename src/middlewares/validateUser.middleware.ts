import { Request, Response, NextFunction } from 'express';
import { ICreateUserDTO, UserRole } from '../DTOs/user.dto';

const USER_ROLES: readonly UserRole[] = [
  'ADMIN',
  'GUARDA',
  'INSTRUCTOR'
];

const isCreateUserDTO = (
  value: unknown
): value is ICreateUserDTO => {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const user = value as Record<string, unknown>;

  const allowedFields = new Set([
    'email',
    'nombre',
    'rol'
  ]);

  return (
    Object.keys(user).every((key) =>
      allowedFields.has(key)
    ) &&
    typeof user.email === 'string' &&
    user.email.trim() !== '' &&
    typeof user.nombre === 'string' &&
    user.nombre.trim() !== '' &&
    typeof user.rol === 'string' &&
    USER_ROLES.includes(user.rol as UserRole)
  );
};

export const validateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isCreateUserDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos del usuario inválidos.'
    });

    return;
  }

  next();
};