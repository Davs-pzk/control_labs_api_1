
import { Request, Response } from 'express';
import { IChangeRoomStatusDTO, ICreateRoomDTO, IUpdateRoomDTO, RoomStatus } from '../DTOs/room.dto';
import { roomService } from '../container';
import { RoomFilters } from '../repositories/room.repository';

export class RoomController {
  public static list = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { nombre, bloque, estado } = req.query;
    const filters: RoomFilters = {
      nombre: nombre as string | undefined,
      bloque: bloque as string | undefined,
      estado: estado as RoomStatus | undefined
    };

    const rooms = await roomService.getRooms(filters);

    res.status(200).json({
      success: true,
      data: rooms
    });
  };

  public static create = async (
    req: Request<Record<string, string>, unknown, ICreateRoomDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.createRoom(req.body);

    res.status(201).json({
      success: true,
      data: room
    });
  };

  public static getById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.getRoomDetail(
      Number(req.params.id)
    );

    res.status(200).json({
      success: true,
      data: room
    });
  };

  public static updatePartial = async (
    req: Request<{ id: string }, unknown, IUpdateRoomDTO>,
    res: Response
  ): Promise<void> => {
    const room = await roomService.updateRoom(
      Number(req.params.id),
      req.body
    );

    res.status(200).json({
      success: true,
      data: room
    });
  };

  public static updateStatus = async (
    req: Request<
      { id: string },
      unknown,
      IChangeRoomStatusDTO
    >,
    res: Response
  ): Promise<void> => {
    const room = await roomService.updateRoomStatus(
      Number(req.params.id),
      req.body.estado
    );

    res.status(200).json({
      success: true,
      data: room
    });
  };
}