export type UserRole = 'ADMIN' | 'GUARDA' | 'INSTRUCTOR';

export interface ICreateUserDTO {
  email: string;
  nombre: string;
  rol: UserRole;
}

export interface IUpdateUserDTO {
  email?: string;
  nombre?: string;
}

export interface IUserActiveDTO {
  activo: boolean;
}