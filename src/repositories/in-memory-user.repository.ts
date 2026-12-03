import { ICreateUserDTO, IUpdateUserDTO } from '../DTOs/user.dto';
import { User, UserFilters, UserRepository } from './user.repository';

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<number, User>();
  private nextId = 1;

  public async create(input: ICreateUserDTO): Promise<User> {
    const user: User = {
      ...input,
      id: this.nextId++,
      activo: true,
      createdAt: new Date().toISOString()
    };

    this.users.set(user.id, user);
    return { ...user };
  }

  public async findAll(filters: UserFilters = {}): Promise<User[]> {
    return [...this.users.values()]
      .filter((user) =>
        filters.email === undefined || user.email === filters.email
      )
      .filter((user) =>
        filters.rol === undefined || user.rol === filters.rol
      )
      .filter((user) =>
        filters.activo === undefined || user.activo === filters.activo
      )
      .map((user) => ({ ...user }));
  }

  public async findById(id: number): Promise<User | null> {
    const user = this.users.get(id);
    return user ? { ...user } : null;
  }

  public async findByEmail(email: string): Promise<User | null> {
    const user = [...this.users.values()].find(
      (candidate) => candidate.email === email
    );

    return user ? { ...user } : null;
  }

  public async update(
    id: number,
    input: IUpdateUserDTO
  ): Promise<User | null> {
    const user = this.users.get(id);

    if (!user) {
      return null;
    }

    const updated: User = {
      ...user,
      ...input
    };

    this.users.set(id, updated);
    return { ...updated };
  }

  public async updateActive(
    id: number,
    activo: boolean
  ): Promise<User | null> {
    const user = this.users.get(id);

    if (!user) {
      return null;
    }

    const updated: User = {
      ...user,
      activo
    };

    this.users.set(id, updated);
    return { ...updated };
  }
}