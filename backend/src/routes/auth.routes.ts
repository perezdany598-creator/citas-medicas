import { Router } from 'express';
import {
  registrarUsuario,
  iniciarSesion,
  obtenerSesionActual,
  cerrarSesion,
} from '../controllers/auth.controller';
import { validarEsquema } from '../middlewares/validate.middleware';
import { verificarAcceso } from '../middlewares/auth.middleware';
import { registroSchema, loginSchema } from '../schemas/auth.schema';

const router = Router();

router.post('/register', validarEsquema(registroSchema), registrarUsuario);
router.post('/login', validarEsquema(loginSchema), iniciarSesion);
router.get('/me', verificarAcceso, obtenerSesionActual);
router.post('/logout', verificarAcceso, cerrarSesion);

export default router;
