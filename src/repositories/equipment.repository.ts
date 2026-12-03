import { EquipmentStatus, EquipmentType, ICreateEquipmentDTO, IUpdateEquipmentDTO } from '../DTOs/equipment.dto';

export interface Equipment extends ICreateEquipmentDTO {
  id: number;
  estado: EquipmentStatus;
}

export interface EquipmentFilters {
  roomId?: string;
  tipo?: EquipmentType;
  estado?: EquipmentStatus;
}

export interface EquipmentRepository {
  create(input: ICreateEquipmentDTO): Promise<Equipment>;
  findAll(filters?: EquipmentFilters): Promise<Equipment[]>;
  findById(id: number): Promise<Equipment | null>;
  findByPlacaSena(placaSena: string): Promise<Equipment | null>;
  findByCodigoActivo(codigoActivo: string): Promise<Equipment | null>;
  update(id: number, input: IUpdateEquipmentDTO): Promise<Equipment | null>;
}