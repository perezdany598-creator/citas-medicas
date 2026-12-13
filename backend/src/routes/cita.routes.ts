import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { listarCitas, crearCita, eliminarCita } from '../controllers/cita.controller';
import { verificarAcceso } from '../middlewares/auth.middleware';
import { validarEsquema } from '../middlewares/validate.middleware';
import { crearCitaSchema } from '../schemas/cita.schema';

const router = Router();

// Límite de 10 entradas durante 5 minutos
const limitadorCitas = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 10,
  message: { error: 'Límite excedido: Solo se permiten 10 solicitudes cada 5 minutos.' },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

// Todas las rutas de citas requieren Sesión activa + JWT válido
router.use(verificarAcceso);

router.get('/', listarCitas);
router.post('/', limitadorCitas, validarEsquema(crearCitaSchema), crearCita);
router.delete('/:id', eliminarCita);

export default router;
