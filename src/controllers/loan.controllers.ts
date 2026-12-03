import {
  NextFunction,
  Request,
  Response
} from 'express';

import { ICreateLoanDTO } from '../DTOs/loan.dto';
import { loanService } from '../container';
import { LoanFilters } from '../repositories/loan.repository';

export class LoanController {
  public static createLoan = async (
    req: Request<
      Record<string, string>,
      unknown,
      ICreateLoanDTO
    >,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const loan = await loanService.createLoan(
        req.body
      );

      res.status(201).json({
        success: true,
        data: loan
      });
    } catch (error) {
      next(error);
    }
  };

  public static getLoansByFilter = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { roomId } = req.query;

      const filters: LoanFilters = {
        roomId:
          typeof roomId === 'string'
            ? roomId
            : undefined
      };

      const loans = await loanService.getLoans(filters);

      res.status(200).json({
        success: true,
        data: loans
      });
    } catch (error) {
      next(error);
    }
  };

  public static getLoanById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const loan = await loanService.getLoanDetail(
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: loan
      });
    } catch (error) {
      next(error);
    }
  };

  public static acceptLoanInventory = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const loan = await loanService.acceptLoan(
        req.params.id
      );

      res.status(200).json({
        success: true,
        data: loan
      });
    } catch (error) {
      next(error);
    }
  };
}