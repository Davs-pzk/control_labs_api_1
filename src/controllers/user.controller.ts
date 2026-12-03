
import { Request, Response } from 'express';
import { ICreateUserDTO, IUpdateUserDTO, UserRole } from '../DTOs/user.dto';
import { userService } from '../container';
import { UserFilters } from '../repositories/user.repository';

export class UserController {
  public static list = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { email, rol, activo } = req.query;
    const filters: UserFilters = {
      email: email as string | undefined,
      rol: rol as UserRole | undefined,
      activo:
        activo === undefined
          ? undefined
          : activo === 'true'
    };

    const users = await userService.getUsers(filters);

    res.status(200).json({
      success: true,
      data: users
    });
  };

  public static create = async (
    req: Request<Record<string, string>, unknown, ICreateUserDTO>,
    res: Response
  ): Promise<void> => {
    const user = await userService.createUser(req.body);

    res.status(201).json({
      success: true,
      data: user
    });
  };

  public static getById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = await userService.getUserDetail(
      Number(req.params.id)
    );

    res.status(200).json({
      success: true,
      data: user
    });
  };

  public static updatePartial = async (
    req: Request<{ id: string }, unknown, IUpdateUserDTO>,
    res: Response
  ): Promise<void> => {
    const user = await userService.updateUser(
      Number(req.params.id),
      req.body
    );

    res.status(200).json({
      success: true,
      data: user
    });
  };

  public static updateActive = async (
    req: Request<{ id: string }, unknown, { activo: boolean }>,
    res: Response
  ): Promise<void> => {
    const user = await userService.setUserActive(
      Number(req.params.id),
      req.body.activo
    );

    res.status(200).json({
      success: true,
      data: user
    });
  };
}