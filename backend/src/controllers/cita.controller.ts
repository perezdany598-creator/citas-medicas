import { Request, Response } from 'express';
import db from '../config/database';
import { CrearCitaInput } from '../schemas/cita.schema';

export const listarCitas = (req: Request, res: Response): void => {
  const usuarioId = req.usuario!.id;
  const stmt = db.prepare('SELECT * FROM citas WHERE usuario_id = ? ORDER BY id DESC');
  const citas = stmt.all(usuarioId);
  res.json(citas);
};

export const crearCita = (req: Request, res: Response): void => {
  const usuarioId = req.usuario!.id;
  const { paciente, correo, telefono, especialidad, fecha, hora, motivo } =
    req.body as CrearCitaInput;

  const stmt = db.prepare(`
    INSERT INTO citas (usuario_id, paciente, correo, telefono, especialidad, fecha, hora, motivo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const resultado = stmt.run(
    usuarioId,
    paciente,
    correo,
    telefono,
    especialidad,
    fecha,
    hora,
    motivo
  );

  const folio = String(resultado.lastInsertRowid).padStart(3, '0');
  res.status(201).json({
    mensaje: `Cita guardada en SQLite con folio #${folio}.`,
    id: resultado.lastInsertRowid,
  });
};

export const eliminarCita = (req: Request, res: Response): void => {
  const usuarioId = req.usuario!.id;
  const citaId = Number(req.params.id);

  if (Number.isNaN(citaId)) {
    res.status(400).json({ error: 'ID de cita inválido.' });
    return;
  }

  const stmt = db.prepare('DELETE FROM citas WHERE id = ? AND usuario_id = ?');
  const resultado = stmt.run(citaId, usuarioId);

  if (resultado.changes === 0) {
    res.status(404).json({ error: 'Cita no encontrada o sin permisos para eliminarla.' });
    return;
  }

  res.json({ mensaje: 'Cita cancelada correctamente.' });
};
