import {
  ICreateLoanDTO,
  LoanStatus
} from '../DTOs/loan.dto';

export type LoanId = string | number;

export interface Loan extends ICreateLoanDTO {
  id: string;
  estado: LoanStatus;
  createdAt: string;
  acceptedAt: string | null;
}

export interface LoanFilters {
  roomId?: string;
  instructorId?: string;
  guardaId?: string;
}

export interface LoanRepository {
  create(input: ICreateLoanDTO): Promise<Loan>;

  findAll(filters?: LoanFilters): Promise<Loan[]>;

  findById(id: LoanId): Promise<Loan | null>;

  isActiveInstructor(id: string): Promise<boolean>;

  updateStatus(
    id: LoanId,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null>;
}
