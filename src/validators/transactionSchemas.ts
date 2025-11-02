import { z } from 'zod';


export const createTransactionSchema = z.object({
  type: z.enum(['income', 'expense'], {
    message: 'Type must be either income or expense'
  }),
  amount: z
    .number({
      message: 'Amount must be a number'
    })
    .positive('Amount must be greater than 0')
    .max(100000000, 'Amount cannot exceed 100,000,000'),
  description: z
    .string({
      message: 'Description is required'
    })
    .trim()
    .min(1, 'Description cannot be empty')
    .max(200, 'Description cannot exceed 200 characters'),
  category: z
    .string({
      message: 'Category is required'
    })
    .trim()
    .min(1, 'Category cannot be empty')
    .max(50, 'Category cannot exceed 50 characters')
    .transform(val => val.toLowerCase()),
  date: z
    .string()
    .datetime('Invalid date format')
    .or(z.date())
    .optional()
    .transform(val => val ? new Date(val) : new Date())
}).strict();


export const updateTransactionSchema = z.object({
  type: z.enum(['income', 'expense'], {
    message: 'Type must be either income or expense'
  }).optional(),
  amount: z
    .number({
      message: 'Amount must be a number'
    })
    .positive('Amount must be greater than 0')
    .max(100000000, 'Amount cannot exceed 100,000,000')
    .optional(),
  description: z
    .string()
    .trim()
    .min(1, 'Description cannot be empty')
    .max(200, 'Description cannot exceed 200 characters')
    .optional(),
  category: z
    .string()
    .trim()
    .min(1, 'Category cannot be empty')
    .max(50, 'Category cannot exceed 50 characters')
    .transform(val => val.toLowerCase())
    .optional(),
  date: z
    .string()
    .datetime('Invalid date format')
    .or(z.date())
    .optional()
    .transform(val => val ? new Date(val) : undefined)
}).strict()
  .refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  });


export const getTransactionsQuerySchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
  category: z.string().trim().min(1).max(50).optional(),
  startDate: z
    .string()
    .datetime('Invalid start date format')
    .optional(),
  endDate: z
    .string()
    .datetime('Invalid end date format')
    .optional()
}).strict()
  .refine(data => {
    if (data.startDate && data.endDate) {
      return new Date(data.startDate) <= new Date(data.endDate);
    }
    return true;
  }, {
    message: 'Start date must be before or equal to end date',
    path: ['endDate']
  });


export const getSummaryQuerySchema = z.object({
  startDate: z
    .string()
    .datetime('Invalid start date format')
    .optional(),
  endDate: z
    .string()
    .datetime('Invalid end date format')
    .optional()
}).strict()
  .refine(data => {
    if (data.startDate && data.endDate) {
      return new Date(data.startDate) <= new Date(data.endDate);
    }
    return true;
  }, {
    message: 'Start date must be before or equal to end date',
    path: ['endDate']
  });


export const idSchema = z.object({
  id: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid transaction ID format')
}).strict();
