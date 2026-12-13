import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'clave_secreta_clinica_segura_2026';

interface JwtPayloadUsuario {
  id: number;
  correo: string;
  nombre: string;
}

export const verificarAcceso = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // 1. Verificar sesión activa en el servidor
  if (!req.session || !req.session.userId) {
    res.status(401).json({
      error: 'Acceso denegado: No hay una sesión activa. Inicia sesión primero.',
    });
    return;
  }

  // 2. Verificar cabecera Authorization: Bearer <JWT>
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Acceso denegado: Token JWT no proporcionado.',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    // 3. Verificar firma y expiración del JWT
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayloadUsuario;

    // 4. Validar que el JWT pertenezca a la misma sesión activa
    if (decoded.id !== req.session.userId || req.session.token !== token) {
      res.status(403).json({
        error: 'Acceso denegado: El token JWT no coincide con la sesión actual.',
      });
      return;
    }

    req.usuario = decoded;
    next();
  } catch {
    res.status(401).json({
      error: 'Acceso denegado: Token JWT inválido o expirado.',
    });
  }
};
