export interface ICreateEnvironmentDTO {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
}

export type EnvironmentStatus = 'OPERATIVO' | 'MANTENIMIENTO' | 'INACTIVO';
