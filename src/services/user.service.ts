import { ICreateUserDTO, IUpdateUserDTO, UserRole } from '../DTOs/user.dto';
import { DomainError } from '../errors/domain.error';
import { User, UserFilters, UserRepository } from '../repositories/user.repository';

const USER_ROLES: readonly UserRole[] = [
  'ADMIN',
  'GUARDA',
  'INSTRUCTOR'
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 120;

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  public async createUser(input: ICreateUserDTO): Promise<User> {
    const email = this.normalizeEmail(input.email);
    const nombre = this.normalizeName(input.nombre);
    this.validateRole(input.rol);

    await this.ensureEmailIsAvailable(email);

    return this.userRepository.create({
      email,
      nombre,
      rol: input.rol
    });
  }

  public async getUsers(filters: UserFilters = {}): Promise<User[]> {
    let email: string | undefined;

    if (filters.email !== undefined) {
      email = this.normalizeEmail(filters.email);
    }

    if (filters.rol !== undefined) {
      this.validateRole(filters.rol);
    }

    return this.userRepository.findAll({
      email,
      rol: filters.rol,
      activo: filters.activo
    });
  }

  public async getUserDetail(id: string | number): Promise<User> {
    this.validateId(id);

    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    return user;
  }

  public async updateUser(
    id: string | number,
    input: IUpdateUserDTO
  ): Promise<User> {
    this.validateId(id);

    const changes: IUpdateUserDTO = {};

    if (input.email !== undefined) {
      changes.email = this.normalizeEmail(input.email);
    }

    if (input.nombre !== undefined) {
      changes.nombre = this.normalizeName(input.nombre);
    }

    if (Object.keys(changes).length === 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'Debe enviar al menos email o nombre para actualizar el usuario.'
      );
    }

    if (changes.email !== undefined) {
      const existing = await this.userRepository.findByEmail(
        changes.email
      );

      if (existing && existing.id !== String(id)) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un usuario registrado con ese email.'
        );
      }
    }

    const updated = await this.userRepository.update(id, changes);

    if (!updated) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    return updated;
  }

  public async setUserActive(
    id: string | number,
    activo: boolean
  ): Promise<User> {
    this.validateId(id);

    const updated = await this.userRepository.updateActive(
      id,
      activo
    );

    if (!updated) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    return updated;
  }

  private async ensureEmailIsAvailable(email: string): Promise<void> {
    const existing = await this.userRepository.findByEmail(email);

    if (existing) {
      throw new DomainError(
        'CONFLICT',
        'Ya existe un usuario registrado con ese email.'
      );
    }
  }

  private normalizeEmail(email: string): string {
    const normalized = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalized)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El email del usuario no tiene un formato válido.'
      );
    }

    return normalized;
  }

  private normalizeName(nombre: string): string {
    const normalized = nombre.trim().replace(/\s+/g, ' ');

    if (normalized === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre del usuario es obligatorio.'
      );
    }

    if (normalized.length > MAX_NAME_LENGTH) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`
      );
    }

    return normalized;
  }

  private validateRole(role: UserRole): void {
    if (!USER_ROLES.includes(role)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El rol debe ser ADMIN, GUARDA o INSTRUCTOR.'
      );
    }
  }

  private validateId(id: string | number): void {
    if (typeof id === 'number' && (!Number.isInteger(id) || id <= 0)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del usuario debe ser un entero positivo.'
      );
    }
  }
}