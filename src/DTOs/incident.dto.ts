export type IncidentPriority = 'BAJA' | 'MEDIA' | 'ALTA';

export type IncidentStatus =
  | 'PENDIENTE'
  | 'EN_PROCESO'
  | 'RESUELTA';

export interface ICreateIncidentDTO {
  equipmentId: string;
  descripcion: string;
  prioridad: IncidentPriority;
}

export interface ICreateIncidentInputDTO extends ICreateIncidentDTO {
  reportedBy: string;
}