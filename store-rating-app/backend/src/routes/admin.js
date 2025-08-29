import { Router } from 'express';
import Joi from 'joi';
import bcrypt from 'bcrypt';
import { pool } from '../lib/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { email, name, address, password as pw, role as roleV } from '../lib/validators.js';

const router = Router();

function sortClause(q, allowed) {
  const s = (q.sortBy || '').toLowerCase();
  const order = (q.order || 'asc').toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return allowed.includes(s) ? `ORDER BY ${s} ${order}` : '';
}

router.get('/dashboard', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const users = await pool.query('SELECT COUNT(*)::int AS count FROM users');
  const stores = await pool.query('SELECT COUNT(*)::int AS count FROM stores');
  const ratings = await pool.query('SELECT COUNT(*)::int AS count FROM ratings');
  res.json({ totalUsers: users.rows[0].count, totalStores: stores.rows[0].count, totalRatings: ratings.rows[0].count });
});

router.post('/users', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const schema = Joi.object({ name, email, address, password: pw, role: roleV });
    const { name: n, email: e, address: a, password, role } = await schema.validateAsync(req.body);
    const exists = await pool.query('SELECT id FROM users WHERE email=$1', [e]);
    if (exists.rowCount) return res.status(409).json({ error: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(`INSERT INTO users(name,email,address,password_hash,role) VALUES($1,$2,$3,$4,$5) RETURNING id,name,email,address,role`, [n,e,a,hash,role]);
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.details?.[0]?.message || e.message });
  }
});

router.get('/users', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { name, email, address, role } = req.query;
  const params = [];
  const where = [];
  if (name) { params.push(`%${name}%`); where.push(`u.name ILIKE $${params.length}`); }
  if (email) { params.push(`%${email}%`); where.push(`u.email ILIKE $${params.length}`); }
  if (address) { params.push(`%${address}%`); where.push(`u.address ILIKE $${params.length}`); }
  if (role) { params.push(role.toUpperCase()); where.push(`u.role = $${params.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sort = sortClause(req.query, ['name','email','address','role']);
  const { rows } = await pool.query(`
    SELECT u.id, u.name, u.email, u.address, u.role,
      CASE WHEN u.role='OWNER' THEN (SELECT COALESCE(AVG(r.rating),0) FROM ratings r JOIN stores s ON s.id=r.store_id WHERE s.owner_id=u.id) END AS owner_rating
    FROM users u
    ${whereSql}
    ${sort || 'ORDER BY u.name ASC'}
  `, params);
  res.json(rows);
});

router.get('/stores', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { name, email, address } = req.query;
  const params = [];
  const where = [];
  if (name) { params.push(`%${name}%`); where.push(`s.name ILIKE $${params.length}`); }
  if (email) { params.push(`%${email}%`); where.push(`s.email ILIKE $${params.length}`); }
  if (address) { params.push(`%${address}%`); where.push(`s.address ILIKE $${params.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sort = sortClause(req.query, ['name','email','address','rating']);
  const { rows } = await pool.query(`
    SELECT s.id, s.name, s.email, s.address,
      COALESCE(AVG(r.rating),0)::float AS rating
    FROM stores s
    LEFT JOIN ratings r ON r.store_id=s.id
    ${whereSql}
    GROUP BY s.id
    ${sort || 'ORDER BY s.name ASC'}
  `, params);
  res.json(rows);
});

export default router;
