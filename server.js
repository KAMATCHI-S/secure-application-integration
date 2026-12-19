const express = require('express');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const db = require('./db');

const app = express();
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(express.static('public'));
app.use('/api/applications', rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  skip: () => process.env.NODE_ENV === 'test'
}));

app.get('/api/internships', (req, res) => {
  res.json({ data: db.prepare('SELECT * FROM internships').all() });
});

function validateApplication(b) {
  const e = [];
  if (!Number.isInteger(b.internship_id)) e.push('Invalid internship_id');
  if (typeof b.name !== 'string' || b.name.trim().length < 2 || b.name.length > 100) e.push('Name must be 2-100 chars');
  if (typeof b.email !== 'string' || b.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) e.push('Invalid email');
  if (b.phone !== undefined && b.phone !== '' && !/^\d{10}$/.test(b.phone)) e.push('Phone must be 10 digits');
  if (b.message !== undefined && (typeof b.message !== 'string' || b.message.length > 500)) e.push('Message max 500 chars');
  return e;
}

app.post('/api/applications', (req, res) => {
  const errors = validateApplication(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const { internship_id, name, email, phone = '', message = '' } = req.body;
  const exists = db.prepare('SELECT id FROM internships WHERE id = ?').get(internship_id);
  if (!exists) return res.status(404).json({ errors: ['Internship not found'] });

  const info = db.prepare(
    'INSERT INTO applications (internship_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?)'
  ).run(internship_id, name.trim(), email.trim(), phone, message.trim());
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ errors: ['Invalid JSON'] });
  console.error(err);
  res.status(500).json({ errors: ['Server error'] });
});

module.exports = app;
if (require.main === module) app.listen(3000, () => console.log('Running on http://localhost:3000'));