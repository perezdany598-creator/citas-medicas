import { Request, Response, NextFunction } from 'express';
import { ZodType, ZodError } from 'zod';

export const validarEsquema = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errores = error.issues.map((issue) => ({
          campo: issue.path.join('.') || 'body',
          mensaje: issue.message,
        }));
        res.status(400).json({
          error: 'Datos rechazados por validación Zod.',
          errores,
        });
        return;
      }
      next(error);
    }
  };
};
