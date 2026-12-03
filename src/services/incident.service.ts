import {
  ICreateIncidentDTO,
  IncidentPriority,
  IncidentStatus
} from '../DTOs/incident.dto';

import { DomainError } from '../errors/domain.error';

import {
  Incident,
  IncidentFilters,
  IncidentRepository
} from '../repositories/incident.repository';

const INCIDENT_PRIORITIES: readonly IncidentPriority[] = [
  'BAJA',
  'MEDIA',
  'ALTA'
];

const INCIDENT_STATUSES: readonly IncidentStatus[] = [
  'PENDIENTE',
  'EN_PROCESO',
  'RESUELTA'
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_DESCRIPTION_LENGTH = 2000;

export class IncidentService {
  constructor(
    private readonly incidentRepository: IncidentRepository
  ) {}

  public async createIncident(
    input: ICreateIncidentDTO
  ): Promise<Incident> {
    this.validateUuid(input.equipmentId, 'equipmentId');
    this.validateUuid(input.reportedBy, 'reportedBy');
    this.validateDescription(input.descripcion);
    this.validatePriority(input.prioridad);

    return this.incidentRepository.create({
      equipmentId: input.equipmentId.toLowerCase(),
      reportedBy: input.reportedBy.toLowerCase(),
      descripcion: input.descripcion.trim(),
      prioridad: input.prioridad
    });
  }

  public async getIncidents(
    filters: IncidentFilters = {}
  ): Promise<Incident[]> {
    if (filters.equipmentId !== undefined) {
      this.validateUuid(filters.equipmentId, 'equipmentId');
    }

    if (filters.reportedBy !== undefined) {
      this.validateUuid(filters.reportedBy, 'reportedBy');
    }

    if (filters.prioridad !== undefined) {
      this.validatePriority(filters.prioridad);
    }

    if (filters.estado !== undefined) {
      this.validateStatus(filters.estado);
    }

    return this.incidentRepository.findAll({
      equipmentId: filters.equipmentId?.toLowerCase(),
      reportedBy: filters.reportedBy?.toLowerCase(),
      prioridad: filters.prioridad,
      estado: filters.estado
    });
  }

  public async getIncidentDetail(
    id: string | number
  ): Promise<Incident> {
    this.validateId(id);

    const incident = await this.incidentRepository.findById(id);

    if (!incident) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe una novedad con identificador ${id}.`
      );
    }

    return incident;
  }

  public async updateIncidentStatus(
    id: string | number,
    status: IncidentStatus
  ): Promise<Incident> {
    this.validateId(id);
    this.validateStatus(status);

    const current = await this.getIncidentDetail(id);
    const nextStatus = this.nextStatus(current.estado);

    if (nextStatus !== status) {
      throw new DomainError(
        'CONFLICT',
        `La transición ${current.estado} → ${status} no está permitida.`
      );
    }

    const updated = await this.incidentRepository.updateStatus(
      id,
      current.estado,
      status
    );

    if (!updated) {
      throw new DomainError(
        'CONFLICT',
        'El incidente cambió de estado y debe consultarse nuevamente.'
      );
    }

    return updated;
  }

  private nextStatus(
    status: IncidentStatus
  ): IncidentStatus | null {
    if (status === 'PENDIENTE') {
      return 'EN_PROCESO';
    }

    if (status === 'EN_PROCESO') {
      return 'RESUELTA';
    }

    return null;
  }

  private validateUuid(
    value: string,
    field: string
  ): void {
    if (!UUID_PATTERN.test(value)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `El campo ${field} debe ser un UUID válido.`
      );
    }
  }

  private validateDescription(
    value: string
  ): void {
    const description = value.trim();

    if (description === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La descripción del incidente es obligatoria.'
      );
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
      throw new DomainError(
        'VALIDATION_ERROR',
        `La descripción no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres.`
      );
    }
  }

  private validatePriority(
    priority: IncidentPriority
  ): void {
    if (!INCIDENT_PRIORITIES.includes(priority)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La prioridad debe ser BAJA, MEDIA o ALTA.'
      );
    }
  }

  private validateStatus(
    status: IncidentStatus
  ): void {
    if (!INCIDENT_STATUSES.includes(status)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado debe ser PENDIENTE, EN_PROCESO o RESUELTA.'
      );
    }
  }

  private validateId(
    id: string | number
  ): void {
    const value = String(id);

    if (!/^[1-9][0-9]*$/.test(value)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del incidente debe ser un entero positivo.'
      );
    }
  }
}