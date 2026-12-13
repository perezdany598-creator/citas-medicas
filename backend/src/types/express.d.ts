import 'express-session';

declare module 'express-session' {
  interface SessionData {
    userId: number;
    correo: string;
    nombre: string;
    token: string;
  }
}

declare global {
  namespace Express {
    interface Request {
      usuario?: {
        id: number;
        correo: string;
        nombre: string;
      };
    }
  }
}
