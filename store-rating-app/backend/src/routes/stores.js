import { Router } from 'express';
import Joi from 'joi';
import { pool } from '../lib/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { name as nameV, address as addrV } from '../lib/validators.js';

const router = Router();

function sortClause(q, allowed) {
  const s = (q.sortBy || '').toLowerCase();
  const order = (q.order || 'asc').toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return allowed.includes(s) ? `ORDER BY ${s} ${order}` : 'ORDER BY name ASC';
}

router.get('/', requireAuth, async (req, res) => {
  const { name, address } = req.query;
  const params = [];
  let where = [];
  if (name) { params.push(`%${name}%`); where.push(`s.name ILIKE $${params.length}`); }
  if (address) { params.push(`%${address}%`); where.push(`s.address ILIKE $${params.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sort = sortClause(req.query, ['name','address','rating']);
  const sql = `
    SELECT s.id, s.name, s.email, s.address,
      COALESCE(AVG(r.rating),0)::float AS rating,
      COALESCE(MAX(CASE WHEN r.user_id=$${params.length+1} THEN r.rating END), NULL) AS my_rating
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    ${whereSql}
    GROUP BY s.id
    ${sort}`;
  params.push(req.user.id);
  const { rows } = await pool.query(sql, params);
  res.json(rows);
});

router.get('/owner/raters', requireAuth, requireRole('OWNER'), async (req, res) => {
  const { rows } = await pool.query(`
    SELECT u.id, u.name, u.email, u.address, r.rating, r.updated_at
    FROM ratings r
    JOIN users u ON u.id=r.user_id
    JOIN stores s ON s.id=r.store_id
    WHERE s.owner_id=$1
    ORDER BY r.updated_at DESC
  `, [req.user.id]);
  const avg = await pool.query(`SELECT COALESCE(AVG(rating),0)::float AS average FROM ratings r JOIN stores s ON s.id=r.store_id WHERE s.owner_id=$1`, [req.user.id]);
  res.json({ average: avg.rows[0].average, raters: rows });
});

router.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const schema = Joi.object({ name: nameV, email: Joi.string().email().required(), address: addrV, ownerId: Joi.number().integer().optional() });
    const { name, email, address, ownerId } = await schema.validateAsync(req.body);
    const { rows } = await pool.query(
      `INSERT INTO stores(name,email,address,owner_id) VALUES($1,$2,$3,$4) RETURNING id,name,email,address,owner_id`,
      [name,email,address,ownerId||null]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(400).json({ error: e.details?.[0]?.message || e.message });
  }
});

export default router;
