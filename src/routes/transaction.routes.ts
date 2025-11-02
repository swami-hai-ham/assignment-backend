import { Router } from 'express';
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary
} from '../controllers/transaction.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
  getTransactionsQuerySchema,
  getSummaryQuerySchema,
  idSchema
} from '../validators/transactionSchemas.js';

const router = Router();


router.post(
  '/',
  validate(createTransactionSchema, 'body'),
  createTransaction
);


router.get(
  '/',
  validate(getTransactionsQuerySchema, 'query'),
  getTransactions
);


router.get(
  '/summary',
  validate(getSummaryQuerySchema, 'query'),
  getSummary
);


router.get(
  '/:id',
  validate(idSchema, 'params'),
  getTransactionById
);


router.put(
  '/:id',
  validate(idSchema, 'params'),
  validate(updateTransactionSchema, 'body'),
  updateTransaction
);


router.delete(
  '/:id',
  validate(idSchema, 'params'),
  deleteTransaction
);

export default router;
