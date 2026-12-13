const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const app = express();
app.use(express.json());

const citas = [];

// =========================================================
// EVIDENCIA 4: TIMEOUT DE 5 SEGUNDOS DE ESPERA
// =========================================================
app.use((req, res, next) => {
  res.setTimeout(5000, () => {
    if (!res.headersSent) {
      res.status(408).json({
        error: 'Timeout: El servidor excedió el tiempo máximo de espera de 5 segundos.'
      });
    }
  });
  next();
});

// =========================================================
// EVIDENCIA 3: CORS SOLO DESDE LOCALHOST (TODO EL TRÁFICO)
// =========================================================
const corsOptions = {
  origin: function (origin, callback) {
    const soloLocalhost = /^https?:\/\/localhost(:\d+)?$/;
    if (origin && soloLocalhost.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Acceso denegado por política CORS: Solo se permite tráfico desde localhost.'));
    }
  }
};
app.use(cors(corsOptions));

// =========================================================
// EVIDENCIA 2: LIMITAR A 10 ENTRADAS DURANTE 5 MINUTOS
// =========================================================
const limitadorCitas = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutos
  limit: 10, // Máximo 10 entradas por IP en 5 minutos
  message: {
    error: 'Límite excedido: Solo se permiten 10 solicitudes cada 5 minutos.'
  },
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

// =========================================================
// EVIDENCIA 1 (PARTE B): FILTRADO Y SANITIZACIÓN EN BACKEND
// =========================================================
const especialidadesValidas = [
  'Medicina General', 'Cardiología', 'Dermatología',
  'Ginecología', 'Pediatría', 'Odontología'
];
const horariosValidos = ['09:00', '10:00', '11:00', '12:00', '16:00', '17:00'];

const filtrosBackend = [
  body('paciente')
    .trim()
    .isLength({ min: 3, max: 60 }).withMessage('Backend: El nombre debe tener entre 3 y 60 caracteres.')
    .matches(/^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]+$/).withMessage('Backend: El nombre solo puede contener letras y espacios.')
    .escape(),
  body('correo')
    .trim()
    .isEmail().withMessage('Backend: Formato de correo electrónico inválido.')
    .normalizeEmail(),
  body('telefono')
    .trim()
    .matches(/^\d{10}$/).withMessage('Backend: El teléfono debe contener 10 dígitos numéricos.'),
  body('especialidad')
    .trim()
    .isIn(especialidadesValidas).withMessage('Backend: Especialidad médica no válida.'),
  body('fecha')
    .isISO8601().withMessage('Backend: Formato de fecha inválido.'),
  body('hora')
    .trim()
    .isIn(horariosValidos).withMessage('Backend: Horario no válido.'),
  body('motivo')
    .trim()
    .isLength({ min: 5, max: 200 }).withMessage('Backend: El motivo debe tener entre 5 y 200 caracteres.')
    .matches(/^[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñ\s.,:()-]+$/).withMessage('Backend: El motivo contiene caracteres no permitidos.')
    .escape()
];

app.get('/api/citas', (req, res) => {
  res.json(citas);
});

app.post('/api/citas', limitadorCitas, filtrosBackend, (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() });
  }

  const nuevaCita = {
    id: citas.length + 1,
    paciente: req.body.paciente,
    correo: req.body.correo,
    telefono: req.body.telefono,
    especialidad: req.body.especialidad,
    fecha: req.body.fecha,
    hora: req.body.hora,
    motivo: req.body.motivo
  };

  citas.push(nuevaCita);
  res.status(201).json({
    mensaje: `Cita confirmada con folio #${String(nuevaCita.id).padStart(3, '0')}.`,
    cita: nuevaCita
  });
});

// Ruta de consulta de disponibilidad lenta (simula saturación de BD para probar el timeout de 5s)
app.get('/api/disponibilidad', (req, res) => {
  setTimeout(() => {
    if (!res.headersSent) {
      res.json({ disponible: true });
    }
  }, 7000);
});

app.use((err, req, res, next) => {
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({ error: err.message });
  }
  res.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(3000, () => {
  console.log('Servidor de Clínica Médica activo en http://localhost:3000');
});
