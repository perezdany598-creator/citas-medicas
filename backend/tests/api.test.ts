import request from 'supertest';
import app from '../src/server';

describe('Pruebas Unitarias y de Integración - API Citas Médicas', () => {
  const agent = request.agent(app);
  const originHeader = 'http://localhost:3000';
  const correoPrueba = `paciente_${Date.now()}@clinica.com`;
  const passwordPrueba = 'ClaveSegura123';
  let authToken = '';
  let citaIdCreada: number | bigint | null = null;

  test('1. GET / debe responder que el servidor está activo', async () => {
    const res = await request(app)
      .get('/')
      .set('Origin', originHeader);

    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('API Clínica Médica Integral');
  });

  test('2. POST /api/auth/register debe registrar un nuevo usuario válido en SQLite', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Origin', originHeader)
      .send({
        nombre: 'Paciente Prueba',
        correo: correoPrueba,
        password: passwordPrueba,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('usuarioId');
  });

  test('3. POST /api/auth/login debe autenticar al usuario, iniciar sesión y devolver JWT', async () => {
    const res = await agent
      .post('/api/auth/login')
      .set('Origin', originHeader)
      .send({
        correo: correoPrueba,
        password: passwordPrueba,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    authToken = res.body.token;
  });

  test('4. POST /api/citas debe agendar una cita médica validada con Zod y JWT', async () => {
    const res = await agent
      .post('/api/citas')
      .set('Origin', originHeader)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        paciente: 'Raul Guillen',
        correo: correoPrueba,
        telefono: '4431234567',
        especialidad: 'Medicina General',
        fecha: '2026-12-20',
        hora: '10:00',
        motivo: 'Consulta general de revision medica preventiva',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    citaIdCreada = res.body.id;
  });

  test('5. GET /api/citas debe bloquear el acceso sin token ni sesión activa', async () => {
    const res = await request(app)
      .get('/api/citas')
      .set('Origin', originHeader);

    expect([401, 403]).toContain(res.statusCode);
  });

  test('6. GET /api/citas debe devolver la lista de citas del usuario autenticado', async () => {
    const res = await agent
      .get('/api/citas')
      .set('Origin', originHeader)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(citaIdCreada).not.toBeNull();
  });
});
