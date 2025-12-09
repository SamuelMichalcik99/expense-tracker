const request = require('supertest');
const { app, prisma } = require('../src/server');
const jwt = require('jsonwebtoken');

describe('Categories & Transactions API', () => {
  let user;
  let token;

  // každý beh testu použije iný email -> žiadny unique conflict
  const testEmail = `cat-user+${Date.now()}@example.com`;

  beforeAll(async () => {
    // vytvor usera priamo v DB
    user = await prisma.user.create({
      data: {
        email: testEmail,
        passwordHash: 'dummy', // heslo v teste neriešime
      },
    });

    token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'test-secret');

    // pre čistotu môžeš ešte vymazať staré kategórie/transakcie toho usera,
    // ale keďže je user vždy nový, nebude mať žiadne
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('vytvorí kategóriu a vráti ju v GET /api/categories', async () => {
    const createRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Food', type: 'EXPENSE' });

    expect(createRes.statusCode).toBeGreaterThanOrEqual(200);
    expect(createRes.statusCode).toBeLessThan(300);

    const listRes = await request(app)
      .get('/api/categories')
      .set('Authorization', `Bearer ${token}`);

    expect(listRes.statusCode).toBe(200);
    const categories = listRes.body;
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.some((c) => c.name === 'Food')).toBe(true);
  });

  it('vytvorí transakciu a vráti ju v GET /api/transactions', async () => {
    const category = await prisma.category.findFirst({
      where: { userId: user.id, name: 'Food' },
    });

    const createRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: 10.5,
        type: 'EXPENSE',
        date: new Date().toISOString(),
        note: 'Test transakcia',
        categoryId: category.id,
      });

    expect(createRes.statusCode).toBeGreaterThanOrEqual(200);
    expect(createRes.statusCode).toBeLessThan(300);

    const listRes = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`);

    expect(listRes.statusCode).toBe(200);
    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body.length).toBeGreaterThan(0);
  });
});
