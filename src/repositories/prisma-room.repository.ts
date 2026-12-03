import { Prisma, PrismaClient, Room as PrismaRoom } from '@prisma/client';
import { ICreateRoomDTO, IUpdateRoomDTO, RoomStatus } from '../DTOs/room.dto';
import { DomainError } from '../errors/domain.error';
import { Room, RoomFilters, RoomId, RoomRepository } from './room.repository';

const toRoomStatus = (value: string): RoomStatus => {
  if (value === 'OPERATIVO' || value === 'MANTENIMIENTO' || value === 'INACTIVO') return value;
  throw new Error(`Estado de ambiente no reconocido en la base de datos: ${value}`);
};

export class PrismaRoomRepository implements RoomRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateRoomDTO): Promise<Room> {
    try {
      const room = await this.database.room.create({ data: { ...input, estado: 'OPERATIVO' } });
      return this.toDomain(room);
    } catch (error) {
      throw this.translateError(error, `Ya existe un ambiente con el nombre ${input.nombre}.`);
    }
  }

  public async findAll(filters: RoomFilters = {}): Promise<Room[]> {
    const rooms = await this.database.room.findMany({
      where: {
        nombre: filters.nombre ? { contains: filters.nombre, mode: 'insensitive' } : undefined,
        bloque: filters.bloque ? { contains: filters.bloque, mode: 'insensitive' } : undefined,
        estado: filters.estado
      },
      orderBy: [{ nombre: 'asc' }, { id: 'asc' }]
    });
    return rooms.map((room) => this.toDomain(room));
  }

  public async findById(id: RoomId): Promise<Room | null> {
    const room = await this.database.room.findUnique({ where: { id: String(id) } });
    return room ? this.toDomain(room) : null;
  }

  public async findByName(nombre: string): Promise<Room | null> {
    const room = await this.database.room.findFirst({ where: { nombre: { equals: nombre, mode: 'insensitive' } } });
    return room ? this.toDomain(room) : null;
  }

  public async update(id: RoomId, input: IUpdateRoomDTO): Promise<Room | null> {
    try {
      return this.toDomain(await this.database.room.update({ where: { id: String(id) }, data: input }));
    } catch (error) {
      if (this.isCode(error, 'P2025')) return null;
      throw this.translateError(error, `Ya existe un ambiente con el nombre ${input.nombre ?? ''}.`);
    }
  }

  public async updateStatus(id: RoomId, estado: RoomStatus): Promise<Room | null> {
    try {
      return this.toDomain(await this.database.room.update({ where: { id: String(id) }, data: { estado } }));
    } catch (error) {
      if (this.isCode(error, 'P2025')) return null;
      throw this.translateError(error, 'Los datos del ambiente incumplen una restricción de la base de datos.');
    }
  }

  private toDomain(room: PrismaRoom): Room {
    return { id: room.id, nombre: room.nombre, bloque: room.bloque, capacidadPcs: room.capacidadPcs, estado: toRoomStatus(room.estado) };
  }

  private isCode(error: unknown, code: string): error is Prisma.PrismaClientKnownRequestError {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }

  private translateError(error: unknown, conflictMessage: string): Error {
    if (this.isCode(error, 'P2002')) return new DomainError('CONFLICT', conflictMessage);
    if (this.isCode(error, 'P2003') || this.isCode(error, 'P2004')) return new DomainError('VALIDATION_ERROR', 'Los datos del ambiente incumplen una restricción de la base de datos.');
    return error instanceof Error ? error : new Error('Error desconocido en la persistencia de ambientes.');
  }
}
