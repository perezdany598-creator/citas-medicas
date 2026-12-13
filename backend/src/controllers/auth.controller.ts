import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/database';
import { JWT_SECRET } from '../middlewares/auth.middleware';

interface UsuarioDB {
  id: number;
  nombre: string;
  correo: string;
  password_hash: string;
}

export const registrarUsuario = async (req: Request, res: Response): Promise<void> => {
  const { nombre, correo, password } = req.body;

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const stmt = db.prepare(
      'INSERT INTO usuarios (nombre, correo, password_hash) VALUES (?, ?, ?)'
    );
    const info = stmt.run(nombre, correo, passwordHash);

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente en SQLite.',
      usuarioId: info.lastInsertRowid,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('UNIQUE constraint failed')) {
      res.status(409).json({ error: 'El correo electrónico ya está registrado.' });
      return;
    }
    res.status(500).json({ error: 'Error al registrar el usuario.' });
  }
};

export const iniciarSesion = async (req: Request, res: Response): Promise<void> => {
  const { correo, password } = req.body;

  const stmt = db.prepare('SELECT * FROM usuarios WHERE correo = ?');
  const usuario = stmt.get(correo) as UsuarioDB | undefined;

  if (!usuario) {
    res.status(401).json({ error: 'Credenciales incorrectas.' });
    return;
  }

  const passwordValido = await bcrypt.compare(password, usuario.password_hash);
  if (!passwordValido) {
    res.status(401).json({ error: 'Credenciales incorrectas.' });
    return;
  }

  // Generar Token JWT con expiración de 1 hora
  const payload = { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

  // Guardar datos en la sesión del servidor
  req.session.userId = usuario.id;
  req.session.correo = usuario.correo;
  req.session.nombre = usuario.nombre;
  req.session.token = token;

  res.json({
    mensaje: `Bienvenido, ${usuario.nombre}`,
    token,
    usuario: payload,
  });
};

export const obtenerSesionActual = (req: Request, res: Response): void => {
  res.json({
    autenticado: true,
    sesionId: req.sessionID,
    usuario: req.usuario,
  });
};

export const cerrarSesion = (req: Request, res: Response): void => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: 'No se pudo cerrar la sesión.' });
      return;
    }
    res.clearCookie('connect.sid');
    res.json({ mensaje: 'Sesión y acceso JWT cerrados correctamente.' });
  });
};
