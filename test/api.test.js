process.env.DB_FILE = ':memory:';
process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../server');

const valid = () => ({
  internship_id: 1,
  name: 'Kamatchi',
  email: 'k@example.com',
  phone: '9876543210',
  message: 'Interested'
});

test('valid application -> 201', async () => {
  const r = await request(app).post('/api/applications').send(valid());
  expect(r.status).toBe(201);
});

test('invalid email -> 400', async () => {
  const r = await request(app).post('/api/applications').send({ ...valid(), email: 'bad' });
  expect(r.status).toBe(400);
});

test('short name -> 400', async () => {
  const r = await request(app).post('/api/applications').send({ ...valid(), name: 'A' });
  expect(r.status).toBe(400);
});

test('invalid phone -> 400', async () => {
  const r = await request(app).post('/api/applications').send({ ...valid(), phone: 'abc' });
  expect(r.status).toBe(400);
});

test('unknown internship -> 404', async () => {
  const r = await request(app).post('/api/applications').send({ ...valid(), internship_id: 99999 });
  expect(r.status).toBe(404);
});

test('SQL injection string is stored safely', async () => {
  const r = await request(app).post('/api/applications')
    .send({ ...valid(), name: "Robert'); DROP TABLE applications;--" });
  expect(r.status).toBe(201);
  const again = await request(app).post('/api/applications').send(valid());
  expect(again.status).toBe(201);
});