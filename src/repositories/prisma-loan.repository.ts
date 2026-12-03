import {
  Loan as PrismaLoan,
  Prisma,
  PrismaClient
} from '@prisma/client';
import {
  ICreateLoanDTO,
  LoanStatus
} from '../DTOs/loan.dto';
import { DomainError } from '../errors/domain.error';
import {
  Loan,
  LoanFilters,
  LoanId,
  LoanRepository
} from './loan.repository';

const toLoanStatus = (value: string): LoanStatus => {
  if (
    value === 'PENDIENTE_APROBACION' ||
    value === 'APROBADO_Y_FIRMADO'
  ) {
    return value;
  }

  throw new Error(
    `Estado de préstamo no reconocido en la base de datos: ${value}`
  );
};

export class PrismaLoanRepository implements LoanRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateLoanDTO): Promise<Loan> {
    try {
      const loan = await this.database.loan.create({
        data: {
          roomId: input.roomId,
          instructorId: input.instructorId,
          guardaId: input.guardaId,
          numeroPc: input.numeroPc
        }
      });

      return this.toDomain(loan);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'La sala, el instructor o el guarda indicados no existen.'
        );
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2004'
      ) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'Los datos del préstamo incumplen una restricción de la base de datos.'
        );
      }

      throw error;
    }
  }

  public async findAll(
    filters: LoanFilters = {}
  ): Promise<Loan[]> {
    const loans = await this.database.loan.findMany({
      where: {
        ...(filters.roomId ? { roomId: filters.roomId } : {}),
        ...(filters.instructorId ? { instructorId: filters.instructorId } : {}),
        ...(filters.guardaId ? { guardaId: filters.guardaId } : {})
      },
      orderBy: { createdAt: 'desc' }
    });

    return loans.map((loan) => this.toDomain(loan));
  }

  public async isActiveInstructor(id: string): Promise<boolean> {
    const instructor = await this.database.user.findFirst({
      where: { id, rol: 'INSTRUCTOR', activo: true },
      select: { id: true }
    });
    return instructor !== null;
  }

  public async findById(
    id: LoanId
  ): Promise<Loan | null> {
    const loan = await this.database.loan.findUnique({
      where: { id: BigInt(String(id)) }
    });

    return loan ? this.toDomain(loan) : null;
  }

  public async updateStatus(
    id: LoanId,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const result = await this.database.loan.updateMany({
      where: {
        id: BigInt(String(id)),
        estado: expectedStatus
      },
      data: {
        estado: status,
        acceptedAt:
          status === 'APROBADO_Y_FIRMADO'
            ? new Date()
            : null
      }
    });

    return result.count === 0
      ? null
      : this.findById(id);
  }

  private toDomain(loan: PrismaLoan): Loan {
    return {
      id: loan.id.toString(),
      roomId: loan.roomId,
      instructorId: loan.instructorId,
      guardaId: loan.guardaId,
      numeroPc: loan.numeroPc,
      estado: toLoanStatus(loan.estado),
      createdAt: loan.createdAt.toISOString(),
      acceptedAt: loan.acceptedAt?.toISOString() ?? null
    };
  }
}
