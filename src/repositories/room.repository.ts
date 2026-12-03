import {
  ICreateRoomDTO,
  IUpdateRoomDTO,
  RoomStatus
} from '../DTOs/room.dto';

export type RoomId = string | number;

export interface Room extends ICreateRoomDTO {
  id: string;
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
  findById(id: RoomId): Promise<Room | null>;
  findByName(nombre: string): Promise<Room | null>;
  update(id: RoomId, input: IUpdateRoomDTO): Promise<Room | null>;
  updateStatus(id: RoomId, estado: RoomStatus): Promise<Room | null>;
}
