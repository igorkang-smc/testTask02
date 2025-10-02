const request = require('supertest');
const app = require('../src/app');
const { sequelize, initializeDatabase } = require('../src/models');

describe('Authentication API', () => {
  beforeAll(async () => {
    await initializeDatabase({ force: true });
  });

  beforeEach(async () => {
    await sequelize.sync({ force: true });
  });

  test('POST /api/users/signup creates a user', async () => {
    const res = await request(app).post('/api/users/signup').send({
      email: 'user@example.com',
      name: 'Test User',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      email: 'user@example.com',
      name: 'Test User',
    });
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  test('POST /api/users/signup rejects duplicate email', async () => {
    await request(app).post('/api/users/signup').send({
      email: 'user@example.com',
      name: 'Test User',
      password: 'password123',
    });

    const res = await request(app).post('/api/users/signup').send({
      email: 'user@example.com',
      name: 'Test User',
      password: 'password123',
    });

    expect(res.status).toBe(409);
  });

  test('POST /api/auth/login returns a JWT token', async () => {
    await request(app).post('/api/users/signup').send({
      email: 'user@example.com',
      name: 'Test User',
      password: 'password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.token).toEqual(expect.any(String));
  });
});
