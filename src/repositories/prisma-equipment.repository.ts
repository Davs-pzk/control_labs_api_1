import { Equipment as PrismaEquipment, Prisma, PrismaClient } from '@prisma/client';
import { EquipmentStatus, EquipmentType, ICreateEquipmentDTO, IUpdateEquipmentDTO } from '../DTOs/equipment.dto';
import { DomainError } from '../errors/domain.error';
import { Equipment, EquipmentFilters, EquipmentId, EquipmentRepository } from './equipment.repository';

const toEquipmentType = (value: string): EquipmentType => {
  if (value === 'COMPUTADOR' || value === 'MOUSE' || value === 'TECLADO' || value === 'CARGADOR' || value === 'TELEVISOR' || value === 'CONTROL_TV') return value;
  throw new Error(`Tipo de equipo no reconocido en la base de datos: ${value}`);
};

const toEquipmentStatus = (value: string): EquipmentStatus => {
  if (value === 'OPERATIVO' || value === 'MANTENIMIENTO' || value === 'FUERA_DE_SERVICIO') return value;
  throw new Error(`Estado de equipo no reconocido en la base de datos: ${value}`);
};

export class PrismaEquipmentRepository implements EquipmentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateEquipmentDTO): Promise<Equipment> {
    try {
      const equipment = await this.database.equipment.create({ data: { ...input, estado: 'OPERATIVO' } });
      return this.toDomain(equipment);
    } catch (error) {
      if (this.isCode(error, 'P2002')) throw new DomainError('CONFLICT', 'Ya existe un equipo con la placa SENA o el código de activo indicado.');
      if (this.isCode(error, 'P2003')) throw new DomainError('VALIDATION_ERROR', 'La sala indicada no existe.');
      if (this.isCode(error, 'P2004')) throw new DomainError('VALIDATION_ERROR', 'Los datos del equipo incumplen una restricción de la base de datos.');
      throw error;
    }
  }

  public async findAll(filters: EquipmentFilters = {}): Promise<Equipment[]> {
    const equipment = await this.database.equipment.findMany({
      where: { roomId: filters.roomId, tipo: filters.tipo, estado: filters.estado },
      orderBy: [{ placaSena: 'asc' }, { id: 'asc' }]
    });
    return equipment.map((item) => this.toDomain(item));
  }

  public async findById(id: EquipmentId): Promise<Equipment | null> {
    const equipment = await this.database.equipment.findUnique({ where: { id: String(id) } });
    return equipment ? this.toDomain(equipment) : null;
  }

  public async findByPlacaSena(placaSena: string): Promise<Equipment | null> {
    const equipment = await this.database.equipment.findFirst({ where: { placaSena: { equals: placaSena, mode: 'insensitive' } } });
    return equipment ? this.toDomain(equipment) : null;
  }

  public async findByCodigoActivo(codigoActivo: string): Promise<Equipment | null> {
    const equipment = await this.database.equipment.findFirst({ where: { codigoActivo: { equals: codigoActivo, mode: 'insensitive' } } });
    return equipment ? this.toDomain(equipment) : null;
  }

  public async update(id: EquipmentId, input: IUpdateEquipmentDTO): Promise<Equipment | null> {
    try {
      const equipment = await this.database.equipment.update({ where: { id: String(id) }, data: input });
      return this.toDomain(equipment);
    } catch (error) {
      if (this.isCode(error, 'P2025')) return null;
      if (this.isCode(error, 'P2002')) throw new DomainError('CONFLICT', 'Ya existe un equipo con la placa SENA o el código de activo indicado.');
      if (this.isCode(error, 'P2003') || this.isCode(error, 'P2004')) throw new DomainError('VALIDATION_ERROR', 'Los datos del equipo incumplen una restricción de la base de datos.');
      throw error;
    }
  }

  private toDomain(equipment: PrismaEquipment): Equipment {
    return { id: equipment.id, placaSena: equipment.placaSena, codigoActivo: equipment.codigoActivo, tipo: toEquipmentType(equipment.tipo), roomId: equipment.roomId, estado: toEquipmentStatus(equipment.estado) };
  }

  private isCode(error: unknown, code: string): error is Prisma.PrismaClientKnownRequestError {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }
}
