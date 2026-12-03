import { Incident as PrismaIncident, Prisma, PrismaClient } from '@prisma/client';
import { ICreateIncidentInputDTO, IncidentPriority, IncidentStatus } from '../DTOs/incident.dto';
import { DomainError } from '../errors/domain.error';
import { Incident, IncidentFilters, IncidentRepository } from './incident.repository';

const toPriority = (value: string): IncidentPriority => {
  if (value === 'BAJA' || value === 'MEDIA' || value === 'ALTA') return value;
  throw new Error(`Prioridad de incidente no reconocida: ${value}`);
};

const toStatus = (value: string): IncidentStatus => {
  if (value === 'PENDIENTE' || value === 'EN_PROCESO' || value === 'RESUELTA') return value;
  throw new Error(`Estado de incidente no reconocido: ${value}`);
};

export class PrismaIncidentRepository implements IncidentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateIncidentInputDTO): Promise<Incident> {
    try {
      const incident = await this.database.incident.create({
        data: { ...input, estado: 'PENDIENTE' }
      });
      return this.toDomain(incident);
    } catch (error) {
      if (this.isCode(error, 'P2003')) {
        throw new DomainError('VALIDATION_ERROR', 'El equipo o usuario reportante no existe.');
      }
      if (this.isCode(error, 'P2004')) {
        throw new DomainError('VALIDATION_ERROR', 'Los datos del incidente incumplen una restricción de la base de datos.');
      }
      throw error;
    }
  }

  public async findAll(filters: IncidentFilters = {}): Promise<Incident[]> {
    const incidents = await this.database.incident.findMany({
      where: {
        equipmentId: filters.equipmentId,
        reportedBy: filters.reportedBy,
        prioridad: filters.prioridad,
        estado: filters.estado
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]
    });
    return incidents.map((incident) => this.toDomain(incident));
  }

  public async findById(id: string | number): Promise<Incident | null> {
    const incident = await this.database.incident.findUnique({ where: { id: BigInt(String(id)) } });
    return incident ? this.toDomain(incident) : null;
  }

  public async updateStatus(
    id: string | number,
    expectedStatus: IncidentStatus,
    status: IncidentStatus
  ): Promise<Incident | null> {
    const result = await this.database.incident.updateMany({
      where: { id: BigInt(String(id)), estado: expectedStatus },
      data: { estado: status }
    });

    if (result.count !== 1) return null;
    return this.findById(id);
  }

  private toDomain(incident: PrismaIncident): Incident {
    return {
      id: incident.id.toString(),
      equipmentId: incident.equipmentId,
      reportedBy: incident.reportedBy,
      descripcion: incident.descripcion,
      prioridad: toPriority(incident.prioridad),
      estado: toStatus(incident.estado),
      createdAt: incident.createdAt.toISOString()
    };
  }

  private isCode(error: unknown, code: string): error is Prisma.PrismaClientKnownRequestError {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }
}
