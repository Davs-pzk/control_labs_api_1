import {
  ICreateUserDTO,
  IUpdateUserDTO,
  UserRole as LegacyUserRole
} from '../DTOs/user.dto';
import { UserRole } from '../auth/roles';

export type UserId = string | number;

export interface User extends ICreateUserDTO {
  id: string;
  activo: boolean;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  passwordHash: string | null;
}

export interface UserFilters {
  email?: string;
  rol?: LegacyUserRole;
  activo?: boolean;
}

export interface UserRepository {
  create(input: ICreateUserDTO): Promise<User>;
  findAll(filters?: UserFilters): Promise<User[]>;
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(id: UserId, input: IUpdateUserDTO): Promise<User | null>;
  updateActive(id: UserId, activo: boolean): Promise<User | null>;
}

export interface AuthUserRepository {
  findByEmailForAuth(email: string): Promise<AuthUser | null>;
}
