import { z } from 'zod';

export const registroSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, 'El nombre debe tener al menos 3 caracteres.')
    .max(60, 'El nombre no puede exceder 60 caracteres.')
    .regex(/^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]+$/, 'El nombre solo puede contener letras y espacios.'),
  correo: z
    .string()
    .trim()
    .email('Formato de correo electrónico inválido.')
    .toLowerCase(),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres.')
    .max(64, 'La contraseña no debe exceder 64 caracteres.')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'La contraseña debe contener al menos una letra y un número.'),
}).strict();

export const loginSchema = z.object({
  correo: z
    .string()
    .trim()
    .email('Correo electrónico inválido.')
    .toLowerCase(),
  password: z
    .string()
    .min(1, 'Ingresa tu contraseña.'),
}).strict();
