import { EquipmentStatus, EquipmentType, ICreateEquipmentDTO, IUpdateEquipmentDTO } from '../DTOs/equipment.dto';
import { DomainError } from '../errors/domain.error';
import { Equipment, EquipmentFilters, EquipmentRepository } from '../repositories/equipment.repository';

const EQUIPMENT_TYPES: readonly EquipmentType[] = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
];

const EQUIPMENT_STATUSES: readonly EquipmentStatus[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'FUERA_DE_SERVICIO'
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_PLATE_LENGTH = 50;
const MAX_ASSET_CODE_LENGTH = 100;

export class EquipmentService {
  constructor(
    private readonly equipmentRepository: EquipmentRepository
  ) {}

  public async createEquipment(
    input: ICreateEquipmentDTO
  ): Promise<Equipment> {
    const placaSena = this.normalizeRequiredText(
      input.placaSena,
      'placaSena',
      MAX_PLATE_LENGTH
    );
    const codigoActivo = this.normalizeRequiredText(
      input.codigoActivo,
      'codigoActivo',
      MAX_ASSET_CODE_LENGTH
    );
    const roomId = this.normalizeRoomId(input.roomId);

    this.validateType(input.tipo);
    await this.ensureIdentifiersAreAvailable(placaSena, codigoActivo);

    return this.equipmentRepository.create({
      placaSena,
      codigoActivo,
      tipo: input.tipo,
      roomId
    });
  }

  public async getEquipment(
    filters: EquipmentFilters = {}
  ): Promise<Equipment[]> {
    const normalizedFilters: EquipmentFilters = {
      roomId:
        filters.roomId === undefined
          ? undefined
          : this.normalizeRoomId(filters.roomId),
      tipo: filters.tipo,
      estado: filters.estado
    };

    if (normalizedFilters.tipo !== undefined) {
      this.validateType(normalizedFilters.tipo);
    }

    if (normalizedFilters.estado !== undefined) {
      this.validateStatus(normalizedFilters.estado);
    }

    return this.equipmentRepository.findAll(normalizedFilters);
  }

  public async getEquipmentDetail(id: string | number): Promise<Equipment> {
    this.validateId(id);

    const equipment = await this.equipmentRepository.findById(id);

    if (!equipment) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${id}.`
      );
    }

    return equipment;
  }

  public async updateEquipment(
    id: string | number,
    input: IUpdateEquipmentDTO
  ): Promise<Equipment> {
    this.validateId(id);

    const changes: IUpdateEquipmentDTO = {};

    if (input.placaSena !== undefined) {
      changes.placaSena = this.normalizeRequiredText(
        input.placaSena,
        'placaSena',
        MAX_PLATE_LENGTH
      );
    }

    if (input.codigoActivo !== undefined) {
      changes.codigoActivo = this.normalizeRequiredText(
        input.codigoActivo,
        'codigoActivo',
        MAX_ASSET_CODE_LENGTH
      );
    }

    if (input.tipo !== undefined) {
      this.validateType(input.tipo);
      changes.tipo = input.tipo;
    }

    if (input.roomId !== undefined) {
      changes.roomId = this.normalizeRoomId(input.roomId);
    }

    if (input.estado !== undefined) {
      this.validateStatus(input.estado);
      changes.estado = input.estado;
    }

    if (Object.keys(changes).length === 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'Debe enviar al menos un campo válido para actualizar el equipo.'
      );
    }

    if (changes.placaSena !== undefined) {
      const existing = await this.equipmentRepository.findByPlacaSena(
        changes.placaSena
      );

      if (existing && existing.id !== String(id)) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un equipo registrado con esa placaSena.'
        );
      }
    }

    if (changes.codigoActivo !== undefined) {
      const existing = await this.equipmentRepository.findByCodigoActivo(
        changes.codigoActivo
      );

      if (existing && existing.id !== String(id)) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un equipo registrado con ese codigoActivo.'
        );
      }
    }

    const updated = await this.equipmentRepository.update(id, changes);

    if (!updated) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${id}.`
      );
    }

    return updated;
  }

  private async ensureIdentifiersAreAvailable(
    placaSena: string,
    codigoActivo: string
  ): Promise<void> {
    const existingPlate =
      await this.equipmentRepository.findByPlacaSena(placaSena);

    if (existingPlate) {
      throw new DomainError(
        'CONFLICT',
        'Ya existe un equipo registrado con esa placaSena.'
      );
    }

    const existingCode =
      await this.equipmentRepository.findByCodigoActivo(codigoActivo);

    if (existingCode) {
      throw new DomainError(
        'CONFLICT',
        'Ya existe un equipo registrado con ese codigoActivo.'
      );
    }
  }

  private normalizeRequiredText(
    value: string,
    field: string,
    maxLength: number
  ): string {
    const normalized = value.trim();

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

  private normalizeRoomId(roomId: string): string {
    const normalized = roomId.trim().toLowerCase();

    if (!UUID_PATTERN.test(normalized)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El campo roomId debe ser un UUID válido.'
      );
    }

    return normalized;
  }

  private validateType(type: EquipmentType): void {
    if (!EQUIPMENT_TYPES.includes(type)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El tipo de equipo no está permitido.'
      );
    }
  }

  private validateStatus(status: EquipmentStatus): void {
    if (!EQUIPMENT_STATUSES.includes(status)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado debe ser OPERATIVO, MANTENIMIENTO o FUERA_DE_SERVICIO.'
      );
    }
  }

  private validateId(id: string | number): void {
    if (typeof id === 'number' && (!Number.isInteger(id) || id <= 0)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del equipo debe ser un entero positivo.'
      );
    }
  }
}