import { type ZodType, ZodError } from 'zod';
import type { Request, Response, NextFunction } from 'express';
import { flattenError } from 'zod';
import { AppError } from '../utils/AppError.js';

export const validate = (
  schema: ZodType<any>,
  source: 'body' | 'query' | 'params' = 'body'
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req[source]);

      if (source === 'body') {
        req.body = parsed; 
      } else {
        Object.assign(req[source], parsed); 
      }

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const flattened = flattenError(err);
        
        const fieldErrors = flattened.fieldErrors;
        return next(new AppError('Validation failed', 422, { errors: fieldErrors }));
      }
      return next(new AppError('Unexpected validation error', 500));
    }
  };
};
