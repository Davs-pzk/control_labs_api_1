import { ICreateEquipmentDTO, IUpdateEquipmentDTO } from '../DTOs/equipment.dto';
import { Equipment, EquipmentFilters, EquipmentRepository } from './equipment.repository';

export class InMemoryEquipmentRepository
  implements EquipmentRepository
{
  private readonly equipment = new Map<string, Equipment>();
  private nextId = 1;

  public async create(
    input: ICreateEquipmentDTO
  ): Promise<Equipment> {
    const equipment: Equipment = {
      ...input,
      id: String(this.nextId++),
      estado: 'OPERATIVO'
    };

    this.equipment.set(equipment.id, equipment);
    return { ...equipment };
  }

  public async findAll(
    filters: EquipmentFilters = {}
  ): Promise<Equipment[]> {
    return [...this.equipment.values()]
      .filter((item) =>
        filters.roomId === undefined || item.roomId === filters.roomId
      )
      .filter((item) =>
        filters.tipo === undefined || item.tipo === filters.tipo
      )
      .filter((item) =>
        filters.estado === undefined || item.estado === filters.estado
      )
      .map((item) => ({ ...item }));
  }

  public async findById(id: number): Promise<Equipment | null> {
    const item = this.equipment.get(String(id));
    return item ? { ...item } : null;
  }

  public async findByPlacaSena(
    placaSena: string
  ): Promise<Equipment | null> {
    const item = [...this.equipment.values()].find(
      (candidate) => candidate.placaSena === placaSena
    );

    return item ? { ...item } : null;
  }

  public async findByCodigoActivo(
    codigoActivo: string
  ): Promise<Equipment | null> {
    const item = [...this.equipment.values()].find(
      (candidate) => candidate.codigoActivo === codigoActivo
    );

    return item ? { ...item } : null;
  }

  public async update(
    id: number,
    input: IUpdateEquipmentDTO
  ): Promise<Equipment | null> {
    const item = this.equipment.get(String(id));

    if (!item) {
      return null;
    }

    const updated: Equipment = {
      ...item,
      ...input
    };

    this.equipment.set(String(id), updated);
    return { ...updated };
  }
}