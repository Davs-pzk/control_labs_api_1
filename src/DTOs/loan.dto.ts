export interface ICreateLoanDTO {
  roomId: string;
  instructorId: string;
  guardaId: string;
  numeroPc: number;
}

export interface ICreateLoanRequestDTO {
  roomId: string;
  instructorId: string;
  numeroPc: number;
}

export type LoanStatus =
  | 'PENDIENTE_APROBACION'
  | 'APROBADO_Y_FIRMADO';
