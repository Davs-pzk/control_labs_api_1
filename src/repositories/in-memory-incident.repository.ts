import {
  ICreateIncidentInputDTO,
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
  private readonly incidents = new Map<string, Incident>();

  private nextId = 1;

  public async create(
    input: ICreateIncidentInputDTO
  ): Promise<Incident> {
    const incident: Incident = {
      ...input,
      id: String(this.nextId++),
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
    id: string | number
  ): Promise<Incident | null> {
    const incident = this.incidents.get(String(id));

    return incident ? { ...incident } : null;
  }

  public async updateStatus(
    id: string | number,
    expectedStatus: IncidentStatus,
    status: IncidentStatus
  ): Promise<Incident | null> {
    const incident = this.incidents.get(String(id));

    if (!incident || incident.estado !== expectedStatus) {
      return null;
    }

    const updated: Incident = {
      ...incident,
      estado: status
    };

    this.incidents.set(String(id), updated);

    return { ...updated };
  }
}