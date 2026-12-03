import { ICreateRoomDTO, IUpdateRoomDTO, RoomStatus } from '../DTOs/room.dto';
import { DomainError } from '../errors/domain.error';
import { Room, RoomFilters, RoomRepository } from '../repositories/room.repository';

const ROOM_STATUSES: readonly RoomStatus[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'INACTIVO'
];

const MAX_NAME_LENGTH = 100;
const MAX_BLOCK_LENGTH = 50;

export class RoomService {
  constructor(private readonly roomRepository: RoomRepository) {}

  public async createRoom(input: ICreateRoomDTO): Promise<Room> {
    const nombre = this.normalizeText(
      input.nombre,
      'nombre',
      MAX_NAME_LENGTH
    );
    const bloque = this.normalizeText(
      input.bloque,
      'bloque',
      MAX_BLOCK_LENGTH
    );

    this.validateCapacity(input.capacidadPcs);
    await this.ensureNameIsAvailable(nombre);

    return this.roomRepository.create({
      nombre,
      bloque,
      capacidadPcs: input.capacidadPcs
    });
  }

  public async getRooms(
    filters: RoomFilters = {}
  ): Promise<Room[]> {
    const normalizedFilters: RoomFilters = {
      nombre:
        filters.nombre === undefined
          ? undefined
          : this.normalizeText(filters.nombre, 'nombre', MAX_NAME_LENGTH),
      bloque:
        filters.bloque === undefined
          ? undefined
          : this.normalizeText(filters.bloque, 'bloque', MAX_BLOCK_LENGTH),
      estado: filters.estado
    };

    if (normalizedFilters.estado !== undefined) {
      this.validateStatus(normalizedFilters.estado);
    }

    return this.roomRepository.findAll(normalizedFilters);
  }

  public async getRoomDetail(id: string | number): Promise<Room> {
    this.validateId(id);

    const room = await this.roomRepository.findById(id);

    if (!room) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${id}.`
      );
    }

    return room;
  }

  public async updateRoom(
    id: string | number,
    input: IUpdateRoomDTO
  ): Promise<Room> {
    this.validateId(id);

    const changes: IUpdateRoomDTO = {};

    if (input.nombre !== undefined) {
      changes.nombre = this.normalizeText(
        input.nombre,
        'nombre',
        MAX_NAME_LENGTH
      );
    }

    if (input.bloque !== undefined) {
      changes.bloque = this.normalizeText(
        input.bloque,
        'bloque',
        MAX_BLOCK_LENGTH
      );
    }

    if (input.capacidadPcs !== undefined) {
      this.validateCapacity(input.capacidadPcs);
      changes.capacidadPcs = input.capacidadPcs;
    }

    if (Object.keys(changes).length === 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'Debe enviar al menos un campo válido para actualizar el ambiente.'
      );
    }

    if (changes.nombre !== undefined) {
      const existing = await this.roomRepository.findByName(
        changes.nombre
      );

      if (existing && existing.id !== String(id)) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un ambiente registrado con ese nombre.'
        );
      }
    }

    const updated = await this.roomRepository.update(id, changes);

    if (!updated) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${id}.`
      );
    }

    return updated;
  }

  public async updateRoomStatus(
    id: string | number,
    estado: RoomStatus
  ): Promise<Room> {
    this.validateId(id);
    this.validateStatus(estado);

    const updated = await this.roomRepository.updateStatus(id, estado);

    if (!updated) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${id}.`
      );
    }

    return updated;
  }

  private async ensureNameIsAvailable(nombre: string): Promise<void> {
    const existing = await this.roomRepository.findByName(nombre);

    if (existing) {
      throw new DomainError(
        'CONFLICT',
        'Ya existe un ambiente registrado con ese nombre.'
      );
    }
  }

  private normalizeText(
    value: string,
    field: string,
    maxLength: number
  ): string {
    const normalized = value.trim().replace(/\s+/g, ' ');

    if (normalized === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El campo ${field} es obligatorio.`
      );
    }

    if (normalized.length > maxLength) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El campo ${field} no puede superar los ${maxLength} caracteres.`
      );
    }

    return normalized;
  }

  private validateCapacity(capacidadPcs: number): void {
    if (!Number.isInteger(capacidadPcs) || capacidadPcs < 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La capacidadPcs debe ser un entero mayor o igual a cero.'
      );
    }
  }

  private validateStatus(estado: RoomStatus): void {
    if (!ROOM_STATUSES.includes(estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado debe ser OPERATIVO, MANTENIMIENTO o INACTIVO.'
      );
    }
  }

  private validateId(id: string | number): void {
    if (typeof id === 'number' && (!Number.isInteger(id) || id <= 0)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del ambiente debe ser un entero positivo.'
      );
    }
  }
}