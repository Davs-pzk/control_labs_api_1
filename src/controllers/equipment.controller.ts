
import { Request, Response } from 'express';
import {
  EquipmentStatus,
  EquipmentType,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../DTOs/equipment.dto';
import { equipmentService } from '../container';
import { EquipmentFilters } from '../repositories/equipment.repository';

export class EquipmentController {
  public static create = async (
    req: Request<Record<string, string>, unknown, ICreateEquipmentDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.createEquipment(req.body);

    res.status(201).json({
      success: true,
      data: equipment
    });
  };

  public static list = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { roomId, tipo, estado } = req.query;
    const filters: EquipmentFilters = {
      roomId: roomId as string | undefined,
      tipo: tipo as EquipmentType | undefined,
      estado: estado as EquipmentStatus | undefined
    };

    const equipment = await equipmentService.getEquipment(filters);

    res.status(200).json({
      success: true,
      data: equipment
    });
  };

  public static getById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.getEquipmentDetail(
      Number(req.params.id)
    );

    res.status(200).json({
      success: true,
      data: equipment
    });
  };

  public static updatePartial = async (
    req: Request<{ id: string }, unknown, IUpdateEquipmentDTO>,
    res: Response
  ): Promise<void> => {
    const equipment = await equipmentService.updateEquipment(
      Number(req.params.id),
      req.body
    );

    res.status(200).json({
      success: true,
      data: equipment
    });
  };
}