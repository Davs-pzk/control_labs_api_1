import { Router } from 'express';

import { LoanController } from '../controllers/loan.controllers';

import {
  validateLoanIdParameter,
  validateLoanPayload,
  validateLoanSearchQuery
} from '../middlewares/validateLoan.middleware';

const router = Router();

router.get(
  '/search',
  validateLoanSearchQuery,
  LoanController.getLoansByFilter
);

router.post(
  '/',
  validateLoanPayload,
  LoanController.createLoan
);

router.put(
  '/:id/accept',
  validateLoanIdParameter,
  LoanController.acceptLoanInventory
);

router.get(
  '/:id',
  validateLoanIdParameter,
  LoanController.getLoanById
);

export default router;