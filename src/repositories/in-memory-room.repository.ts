import { ICreateRoomDTO, IUpdateRoomDTO, RoomStatus } from '../DTOs/room.dto';
import { Room,RoomFilters, RoomRepository } from './room.repository';

export class InMemoryRoomRepository implements RoomRepository {
  private readonly rooms = new Map<string, Room>();
  private nextId = 1;

  public async create(input: ICreateRoomDTO): Promise<Room> {
    const room: Room = {
      ...input,
      id: String(this.nextId++),
      estado: 'OPERATIVO'
    };

    this.rooms.set(room.id, room);
    return { ...room };
  }

  public async findAll(filters: RoomFilters = {}): Promise<Room[]> {
    return [...this.rooms.values()]
      .filter((room) =>
        filters.nombre === undefined || room.nombre === filters.nombre
      )
      .filter((room) =>
        filters.bloque === undefined || room.bloque === filters.bloque
      )
      .filter((room) =>
        filters.estado === undefined || room.estado === filters.estado
      )
      .map((room) => ({ ...room }));
  }

  public async findById(id: number): Promise<Room | null> {
    const room = this.rooms.get(String(id));
    return room ? { ...room } : null;
  }

  public async findByName(nombre: string): Promise<Room | null> {
    const room = [...this.rooms.values()].find(
      (candidate) => candidate.nombre === nombre
    );

    return room ? { ...room } : null;
  }

  public async update(
    id: number,
    input: IUpdateRoomDTO
  ): Promise<Room | null> {
    const room = this.rooms.get(String(id));

    if (!room) {
      return null;
    }

    const updated: Room = {
      ...room,
      ...input
    };

    this.rooms.set(String(id), updated);
    return { ...updated };
  }

  public async updateStatus(
    id: number,
    estado: RoomStatus
  ): Promise<Room | null> {
    const room = this.rooms.get(String(id));

    if (!room) {
      return null;
    }

    const updated: Room = {
      ...room,
      estado
    };

    this.rooms.set(String(id), updated);
    return { ...updated };
  }
}