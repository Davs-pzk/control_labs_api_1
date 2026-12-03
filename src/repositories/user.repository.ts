
import { ICreateUserDTO, IUpdateUserDTO, UserRole } from '../DTOs/user.dto';

export interface User extends ICreateUserDTO {
  id: number;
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
  findById(id: number): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(id: number, input: IUpdateUserDTO): Promise<User | null>;
  updateActive(id: number, activo: boolean): Promise<User | null>;
}