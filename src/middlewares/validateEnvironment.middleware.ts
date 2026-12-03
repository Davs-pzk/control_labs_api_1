import { Request, Response, NextFunction } from 'express';
import { ICreateEnvironmentDTO } from '../DTOs/environment.dto';

const isCreateEnvironmentDTO = (
  value: unknown
): value is ICreateEnvironmentDTO => {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const environment = value as Record<string, unknown>;

  const allowedFields = new Set([
    'nombre',
    'bloque',
    'capacidadPcs'
  ]);

  return (
    Object.keys(environment).every((key) =>
      allowedFields.has(key)
    ) &&
    typeof environment.nombre === 'string' &&
    environment.nombre.trim() !== '' &&
    typeof environment.bloque === 'string' &&
    environment.bloque.trim() !== '' &&
    typeof environment.capacidadPcs === 'number' &&
    Number.isInteger(environment.capacidadPcs)
  );
};

export const validateEnvironmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isCreateEnvironmentDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos del ambiente inválidos.'
    });

    return;
  }

  next();
};