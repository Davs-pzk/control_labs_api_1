export type UserRole = 'ADMIN' | 'GUARDA' | 'INSTRUCTOR';

export interface ICreateUserDTO {
  email: string;
  nombre: string;
  rol: UserRole;
}
