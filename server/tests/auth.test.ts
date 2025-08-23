// tests/auth.test.ts
import request from 'supertest';
import { buildApp } from '../src/app';
import { prisma } from '../src/lib/prisma';

const app = buildApp();

type HeaderLike = { [key: string]: unknown } & { 'set-cookie'?: string | string[] };
function getCookieArray(h: HeaderLike): string[] {
  const raw = h['set-cookie'];
  return Array.isArray(raw) ? raw : raw ? [raw] : [];
}

describe('Auth flow', () => {
  const email = `user_${Date.now()}@example.com`;
  const password = 'Password_1234';

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('registers, logs in, refreshes, and accesses protected route', async () => {
    // register
    const reg = await request(app).post('/auth/register').send({ email, password });
    expect(reg.status).toBe(201);
    expect(reg.body.user.email).toBe(email);
    const regCookies = getCookieArray(reg.headers as HeaderLike);
    expect(regCookies.length).toBeGreaterThan(0);

    // login
    const login = await request(app).post('/auth/login').send({ email, password });
    expect(login.status).toBe(200);
    const accessToken: string = login.body.tokens?.accessToken;
    expect(accessToken).toBeTruthy();
    const loginCookies = getCookieArray(login.headers as HeaderLike);
    const refreshCookie = loginCookies.find((c) => c.includes('refreshToken='));
    expect(refreshCookie).toBeTruthy();

    // protected route
    const me = await request(app).get('/auth/me').set('Authorization', `Bearer ${accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);

    // refresh (rotate)
    const refreshed = await request(app).post('/auth/refresh').set('Cookie', refreshCookie as string);
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.tokens?.accessToken).toBeTruthy();

    // logout
    const logout = await request(app).post('/auth/logout').set('Cookie', refreshCookie as string);
    expect(logout.status).toBe(204);
  });
});
