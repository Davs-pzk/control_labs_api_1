import { ICreateRoomDTO, IUpdateRoomDTO, RoomStatus } from '../DTOs/room.dto';

export interface Room extends ICreateRoomDTO {
  id: number;
  estado: RoomStatus;
}

export interface RoomFilters {
  nombre?: string;
  bloque?: string;
  estado?: RoomStatus;
}

export interface RoomRepository {
  create(input: ICreateRoomDTO): Promise<Room>;
  findAll(filters?: RoomFilters): Promise<Room[]>;
  findById(id: number): Promise<Room | null>;
  findByName(nombre: string): Promise<Room | null>;
  update(id: number, input: IUpdateRoomDTO): Promise<Room | null>;
  updateStatus(
    id: number,
    estado: RoomStatus
  ): Promise<Room | null>;
}