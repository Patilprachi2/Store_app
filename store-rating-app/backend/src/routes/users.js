import { Router } from 'express';
import bcrypt from 'bcrypt';
import Joi from 'joi';
import { requireAuth } from '../middleware/auth.js';
import { pool } from '../lib/db.js';
import { password as pw } from '../lib/validators.js';

const router = Router();

router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT id,name,email,address,role FROM users WHERE id=$1', [req.user.id]);
  res.json(rows[0]);
});

router.put('/me/password', requireAuth, async (req, res) => {
  try {
    const { oldPassword, newPassword } = await Joi.object({ oldPassword: Joi.string().required(), newPassword: pw }).validateAsync(req.body);
    const { rows } = await pool.query('SELECT password_hash FROM users WHERE id=$1', [req.user.id]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    const ok = await bcrypt.compare(oldPassword, rows[0].password_hash);
    if (!ok) return res.status(400).json({ error: 'Old password incorrect' });
    const hash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS||'10',10));
    await pool.query('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, req.user.id]);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.details?.[0]?.message || e.message });
  }
});

export default router;
