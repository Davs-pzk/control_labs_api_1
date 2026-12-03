import {
  Request,
  Response,
  NextFunction
} from 'express';

import { ICreateLoanDTO } from '../DTOs/loan.dto';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const BIGINT_PATTERN = /^[1-9]\d*$/;

const isUuid = (
  value: unknown
): value is string =>
  typeof value === 'string' &&
  UUID_PATTERN.test(value);

const isCreateLoanDTO = (
  value: unknown
): value is ICreateLoanDTO => {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const loan = value as Record<string, unknown>;

  const allowedFields = new Set([
    'roomId',
    'instructorId',
    'guardaId',
    'numeroPc'
  ]);

  return (
    Object.keys(loan).length === allowedFields.size &&
    Object.keys(loan).every((key) =>
      allowedFields.has(key)
    ) &&
    isUuid(loan.roomId) &&
    isUuid(loan.instructorId) &&
    isUuid(loan.guardaId) &&
    typeof loan.numeroPc === 'number' &&
    Number.isInteger(loan.numeroPc) &&
    loan.numeroPc > 0
  );
};

export const validateLoanPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isCreateLoanDTO(req.body)) {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'Datos del préstamo inválidos.'
    });

    return;
  }

  next();
};

export const validateLoanIdParameter = (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void => {
  if (!BIGINT_PATTERN.test(req.params.id)) {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'El identificador del préstamo debe ser un entero positivo.'
    });

    return;
  }

  next();
};

export const validateLoanSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { roomId } = req.query;

  if (
    roomId !== undefined &&
    !isUuid(roomId)
  ) {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'El filtro roomId debe ser un UUID válido.'
    });

    return;
  }

  next();
};