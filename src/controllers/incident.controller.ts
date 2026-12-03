import { Request, Response } from 'express';
import { IncidentPriority, IncidentStatus, ICreateIncidentDTO } from '../DTOs/incident.dto';
import { incidentService } from '../container';
import {IncidentFilters} from '../repositories/incident.repository';

export class IncidentController {
  public static createIncident = async (
    req: Request<
      Record<string, string>,
      unknown,
      ICreateIncidentDTO
    >,
    res: Response
  ): Promise<void> => {
    const incident =
      await incidentService.createIncident(req.body);

    res.status(201).json({
      success: true,
      data: incident
    });
  };

  public static getIncidents = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const {
      equipmentId,
      reportedBy,
      prioridad,
      estado
    } = req.query;

    const filters: IncidentFilters = {
      equipmentId: equipmentId as string | undefined,
      reportedBy: reportedBy as string | undefined,
      prioridad: prioridad as IncidentPriority | undefined,
      estado: estado as IncidentStatus | undefined
    };

    const incidents =
      await incidentService.getIncidents(filters);

    res.status(200).json({
      success: true,
      data: incidents
    });
  };

  public static getIncidentById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const incident =
      await incidentService.getIncidentDetail(
        Number(req.params.id)
      );

    res.status(200).json({
      success: true,
      data: incident
    });
  };

  public static updateIncidentStatus = async (
    req: Request<
      { id: string },
      unknown,
      { estado: IncidentStatus }
    >,
    res: Response
  ): Promise<void> => {
    const incident =
      await incidentService.updateIncidentStatus(
        Number(req.params.id),
        req.body.estado
      );

    res.status(200).json({
      success: true,
      data: incident
    });
  };
}