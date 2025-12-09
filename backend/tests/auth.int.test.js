process.env.NODE_ENV = 'test';

const request = require('supertest');
const { app, prisma } = require('../src/server');

describe('Auth API', () => {
  const testEmail = 'test@example.com';
  const testPassword = 'secret123';

  beforeAll(async () => {
    // vyčisti userov s týmto emailom
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('REGISTER: zaregistruje nového používateľa', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: testEmail, password: testPassword });

    // ak tvoja route vracia iný status/body, uprav očakávania
    expect(res.statusCode).toBeGreaterThanOrEqual(200);
    expect(res.statusCode).toBeLessThan(300);
  });

  it('LOGIN: prihlási používateľa a vráti token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: testPassword });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });
});
