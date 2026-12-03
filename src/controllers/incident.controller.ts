import { NextFunction, Request, Response } from 'express';
import { IncidentPriority, IncidentStatus, ICreateIncidentDTO } from '../DTOs/incident.dto';
import { DomainError } from '../errors/domain.error';
import { incidentService } from '../container';
import {IncidentFilters} from '../repositories/incident.repository';

export class IncidentController {
  public static createIncident = async (
    req: Request<
      Record<string, string>,
      unknown,
      ICreateIncidentDTO
    >,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
      const incident = await incidentService.createIncident({
        ...req.body,
        reportedBy: req.user.id
      });

      res.status(201).json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  };

  public static getIncidents = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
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
    } catch (error) {
      next(error);
    }
  };

  public static getIncidentById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
      const incident =
        await incidentService.getIncidentDetail(
          Number(req.params.id)
        );

      res.status(200).json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateIncidentStatus = async (
    req: Request<
      { id: string },
      unknown,
      { estado: IncidentStatus }
    >,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
      const incident =
        await incidentService.updateIncidentStatus(
          Number(req.params.id),
          req.body.estado
        );

      res.status(200).json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  };
}