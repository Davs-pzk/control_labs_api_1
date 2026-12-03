import {
  ICreateIncidentDTO,
  IncidentStatus
} from '../DTOs/incident.dto';

import {
  Incident,
  IncidentFilters,
  IncidentRepository
} from './incident.repository';

export class InMemoryIncidentRepository
  implements IncidentRepository
{
  private readonly incidents = new Map<number, Incident>();

  private nextId = 1;

  public async create(
    input: ICreateIncidentDTO
  ): Promise<Incident> {
    const incident: Incident = {
      ...input,
      id: this.nextId++,
      estado: 'PENDIENTE',
      createdAt: new Date().toISOString()
    };

    this.incidents.set(incident.id, incident);

    return { ...incident };
  }

  public async findAll(
    filters: IncidentFilters = {}
  ): Promise<Incident[]> {
    return [...this.incidents.values()]
      .filter((incident) =>
        filters.equipmentId === undefined ||
        incident.equipmentId === filters.equipmentId
      )
      .filter((incident) =>
        filters.reportedBy === undefined ||
        incident.reportedBy === filters.reportedBy
      )
      .filter((incident) =>
        filters.prioridad === undefined ||
        incident.prioridad === filters.prioridad
      )
      .filter((incident) =>
        filters.estado === undefined ||
        incident.estado === filters.estado
      )
      .map((incident) => ({ ...incident }));
  }

  public async findById(
    id: number
  ): Promise<Incident | null> {
    const incident = this.incidents.get(id);

    return incident ? { ...incident } : null;
  }

  public async updateStatus(
    id: number,
    expectedStatus: IncidentStatus,
    status: IncidentStatus
  ): Promise<Incident | null> {
    const incident = this.incidents.get(id);

    if (!incident || incident.estado !== expectedStatus) {
      return null;
    }

    const updated: Incident = {
      ...incident,
      estado: status
    };

    this.incidents.set(id, updated);

    return { ...updated };
  }
}