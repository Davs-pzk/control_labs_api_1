import { Prisma, PrismaClient, User as PrismaUser } from '@prisma/client';
import { ICreateUserDTO, IUpdateUserDTO, UserRole } from '../DTOs/user.dto';
import { isUserRole } from '../auth/roles';
import { DomainError } from '../errors/domain.error';
import {
  AuthUserRepository,
  User,
  UserFilters,
  UserId,
  UserRepository
} from './user.repository';

const toUserRole = (value: string): UserRole => {
  if (value === 'ADMIN' || value === 'GUARDA' || value === 'INSTRUCTOR') return value;
  throw new Error(`Rol de usuario no reconocido en la base de datos: ${value}`);
};

export class PrismaUserRepository implements UserRepository, AuthUserRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateUserDTO): Promise<User> {
    try {
      return this.toDomain(await this.database.user.create({ data: input }));
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new DomainError('CONFLICT', `Ya existe un usuario con el email ${input.email}.`);
      }
      throw this.translateConstraintError(error);
    }
  }

  public async findAll(filters: UserFilters = {}): Promise<User[]> {
    const users = await this.database.user.findMany({
      where: {
        rol: filters.rol,
        activo: filters.activo,
        email: filters.email ? { contains: filters.email, mode: 'insensitive' } : undefined
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }]
    });
    return users.map((user) => this.toDomain(user));
  }

  public async findById(id: UserId): Promise<User | null> {
    const user = await this.database.user.findUnique({ where: { id: String(id) } });
    return user ? this.toDomain(user) : null;
  }

  public async findByEmail(email: string): Promise<User | null> {
    const user = await this.database.user.findUnique({ where: { email } });
    return user ? this.toDomain(user) : null;
  }

  public async findByEmailForAuth(email: string) {
    const user = await this.database.user.findUnique({ where: { email } });
    if (!user) {
      return null;
    }
    if (!isUserRole(user.rol)) {
      throw new Error(`Rol de usuario no reconocido en la base de datos: ${user.rol}`);
    }

    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
      activo: user.activo,
      passwordHash: user.passwordHash
    };
  }

  public async update(id: UserId, input: IUpdateUserDTO): Promise<User | null> {
    try {
      const user = await this.database.user.update({ where: { id: String(id) }, data: input });
      return this.toDomain(user);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return null;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new DomainError('CONFLICT', `Ya existe un usuario con el email ${input.email ?? ''}.`);
      }
      throw this.translateConstraintError(error);
    }
  }

  public async updateActive(id: UserId, activo: boolean): Promise<User | null> {
    try {
      return this.toDomain(await this.database.user.update({ where: { id: String(id) }, data: { activo } }));
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return null;
      throw error;
    }
  }

  private toDomain(user: PrismaUser): User {
    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: toUserRole(user.rol),
      activo: user.activo,
      createdAt: user.createdAt.toISOString()
    };
  }

  private translateConstraintError(error: unknown): Error {
    if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2003' || error.code === 'P2004')) {
      return new DomainError('VALIDATION_ERROR', 'Los datos del usuario incumplen una restricción de la base de datos.');
    }
    return error instanceof Error ? error : new Error('Error desconocido en la persistencia de usuarios.');
  }
}
