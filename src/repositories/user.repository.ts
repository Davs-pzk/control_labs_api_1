import {
  ICreateUserDTO,
  IUpdateUserDTO,
  UserRole
} from '../DTOs/user.dto';

export type UserId = string | number;

export interface User extends ICreateUserDTO {
  id: string;
  activo: boolean;
  createdAt: string;
}

export interface UserFilters {
  email?: string;
  rol?: UserRole;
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
