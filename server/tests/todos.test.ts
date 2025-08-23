import request from 'supertest';
import { buildApp } from '../src/app';
import { prisma } from '../src/lib/prisma';

const app = buildApp();

describe('Todos (protected)', () => {
  const email = `todo_${Date.now()}@example.com`;
  const password = 'Password_1234';
  let accessToken = '';

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates and lists todos for a user', async () => {
    await request(app).post('/auth/register').send({ email, password });
    const login = await request(app).post('/auth/login').send({ email, password });
    accessToken = login.body.tokens.accessToken;

    const created = await request(app)
      .post('/todos')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Test item', description: 'Test desc', priority: 'LOW' });
    expect(created.status).toBe(201);
    const todoId = created.body.data.id;

    const list = await request(app)
      .get('/todos?page=1&limit=10')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(list.status).toBe(200);
    expect(list.body.pagination.total).toBeGreaterThanOrEqual(1);

    const toggled = await request(app)
      .patch(`/todos/${todoId}/toggle`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(toggled.status).toBe(200);

    const del = await request(app)
      .delete(`/todos/${todoId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(del.status).toBe(204);
  });
});
