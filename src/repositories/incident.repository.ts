import {
  ICreateIncidentDTO,
  IncidentPriority,
  IncidentStatus
} from '../DTOs/incident.dto';

export interface Incident extends ICreateIncidentDTO {
  id: string;
  estado: IncidentStatus;
  createdAt: string;
}

export interface IncidentFilters {
  equipmentId?: string;
  reportedBy?: string;
  prioridad?: IncidentPriority;
  estado?: IncidentStatus;
}

export interface IncidentRepository {
  create(input: ICreateIncidentDTO): Promise<Incident>;

  findAll(filters?: IncidentFilters): Promise<Incident[]>;

  findById(id: string | number): Promise<Incident | null>;

  updateStatus(
    id: string | number,
    expectedStatus: IncidentStatus,
    status: IncidentStatus
  ): Promise<Incident | null>;
}