import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import session from 'express-session';
import './config/database';
import authRoutes from './routes/auth.routes';
import citaRoutes from './routes/cita.routes';
import path from 'path';

const app = express();

// 1. Protecciones de cabeceras HTTP con Helmet
app.use(helmet({ contentSecurityPolicy: false }));

// 2. Timeout de 5 segundos de espera
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setTimeout(5000, () => {
    if (!res.headersSent) {
      res.status(408).json({
        error: 'Timeout: El servidor excedió el tiempo de espera de 5 segundos.',
      });
    }
  });
  next();
});

// 3. CORS: aceptar tráfico únicamente desde localhost (con credenciales para sesiones)
const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    const permitido = !origin || /^https?:\/\/(localhost(:\d+)?|.+\.onrender\.com)$/.test(origin);
    if (permitido) {
      callback(null, true);
    } else {
      callback(new Error('Acceso denegado por política CORS.'));
    }
  },
  credentials: true,
};
app.use(cors(corsOptions));

app.use(express.static(path.join(__dirname, '../../frontend')));

// 4. Límite de tamaño de payload JSON (buena práctica contra DoS)
app.use(express.json({ limit: '10kb' }));

// 5. Control de Sesiones
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'sesion_secreta_clinica_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000, // 1 hora
    },
  })
);

// 6. Rutas de la aplicación
app.use('/api/auth', authRoutes);
app.use('/api/citas', citaRoutes);

// Ruta de consulta de disponibilidad lenta para probar el timeout de 5s
app.get('/api/disponibilidad', (_req: Request, res: Response) => {
  setTimeout(() => {
    if (!res.headersSent) {
      res.json({ disponible: true });
    }
  }, 7000);
});

// Ruta raíz para verificación de estado y descubrimiento en DAST
app.get('/', (_req: Request, res: Response) => {
  res.status(200).send(`
    <h1>API Clínica Médica Integral</h1>
    <a href="/api/disponibilidad">Disponibilidad</a>
    <a href="/api/citas">Citas</a>
    <a href="/api/auth/login">Login</a>
  `);
});

// Manejador global de errores
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err.message && err.message.includes('CORS')) {
    res.status(403).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: 'Error interno del servidor.' });
});

const PORT = Number(process.env.PORT) || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor activo en el puerto ${PORT}`);
  });
}



export default app;
