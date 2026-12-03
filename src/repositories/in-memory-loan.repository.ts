import {
  ICreateLoanDTO,
  LoanStatus
} from '../DTOs/loan.dto';

import {
  Loan,
  LoanFilters,
  LoanId,
  LoanRepository
} from './loan.repository';

export class InMemoryLoanRepository implements LoanRepository {
  private readonly loans = new Map<string, Loan>();
  private nextId = 1;

  public async create(input: ICreateLoanDTO): Promise<Loan> {
    const loan: Loan = {
      ...input,
      id: String(this.nextId++),
      estado: 'PENDIENTE_APROBACION',
      createdAt: new Date().toISOString(),
      acceptedAt: null
    };

    this.loans.set(loan.id, loan);
    return { ...loan };
  }

  public async findAll(filters: LoanFilters = {}): Promise<Loan[]> {
    const normalizedRoomId = filters.roomId?.toLowerCase();
    const normalizedInstructorId = filters.instructorId?.toLowerCase();
    const normalizedGuardaId = filters.guardaId?.toLowerCase();

    return [...this.loans.values()]
      .filter((loan) => normalizedRoomId === undefined || loan.roomId.toLowerCase() === normalizedRoomId)
      .filter((loan) => normalizedInstructorId === undefined || loan.instructorId.toLowerCase() === normalizedInstructorId)
      .filter((loan) => normalizedGuardaId === undefined || loan.guardaId.toLowerCase() === normalizedGuardaId)
      .map((loan) => ({ ...loan }));
  }

  public async findById(id: LoanId): Promise<Loan | null> {
    const loan = this.loans.get(String(id));
    return loan ? { ...loan } : null;
  }

  public async isActiveInstructor(_id: string): Promise<boolean> {
    return true;
  }

  public async updateStatus(
    id: LoanId,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const normalizedId = String(id);
    const current = this.loans.get(normalizedId);

    if (!current || current.estado !== expectedStatus) {
      return null;
    }

    const updated: Loan = {
      ...current,
      estado: status,
      acceptedAt: status === 'APROBADO_Y_FIRMADO' ? new Date().toISOString() : current.acceptedAt
    };

    this.loans.set(normalizedId, updated);
    return { ...updated };
  }
}
