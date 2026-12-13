import { z } from 'zod';

const especialidadesValidas = [
  'Medicina General',
  'Cardiología',
  'Dermatología',
  'Ginecología',
  'Pediatría',
  'Odontología',
] as const;

const horariosValidos = ['09:00', '10:00', '11:00', '12:00', '16:00', '17:00'] as const;

export const crearCitaSchema = z.object({
  paciente: z
    .string()
    .trim()
    .min(3, 'El nombre del paciente debe tener entre 3 y 60 caracteres.')
    .max(60, 'El nombre del paciente debe tener entre 3 y 60 caracteres.')
    .regex(/^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]+$/, 'El nombre solo puede contener letras y espacios.'),
  correo: z
    .string()
    .trim()
    .email('Formato de correo electrónico inválido.')
    .toLowerCase(),
  telefono: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'El teléfono debe contener exactamente 10 dígitos numéricos.'),
  especialidad: z.enum(especialidadesValidas, {
    message: 'Especialidad médica no válida.',
  }),
  fecha: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD).'),
  hora: z.enum(horariosValidos, {
    message: 'Horario no válido.',
  }),
  motivo: z
    .string()
    .trim()
    .min(5, 'El motivo debe tener entre 5 y 200 caracteres.')
    .max(200, 'El motivo debe tener entre 5 y 200 caracteres.')
    .regex(
      /^[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñ\s.,:()-]+$/,
      'El motivo contiene caracteres no permitidos.'
    ),
}).strict();

export type CrearCitaInput = z.infer<typeof crearCitaSchema>;
