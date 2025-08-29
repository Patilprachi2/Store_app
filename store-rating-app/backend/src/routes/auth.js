import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../lib/db.js';
import { email, name, address, password as pw } from '../lib/validators.js';
import Joi from 'joi';
import dotenv from 'dotenv';
dotenv.config();

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const schema = Joi.object({ name, email, address, password: pw });
    const { name: n, email: e, address: a, password } = await schema.validateAsync(req.body);
    const exists = await pool.query('SELECT id FROM users WHERE email=$1', [e]);
    if (exists.rowCount) return res.status(409).json({ error: 'Email already registered' });
    const hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS||'10',10));
    const { rows } = await pool.query(
      `INSERT INTO users(name,email,address,password_hash,role)
       VALUES($1,$2,$3,$4,'USER') RETURNING id,name,email,address,role`,
       [n,e,a,hash]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.details?.[0]?.message || err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email: e, password } = await Joi.object({ email, password: Joi.string().required() }).validateAsync(req.body);
    const { rows } = await pool.query('SELECT id,name,email,address,role,password_hash FROM users WHERE email=$1', [e]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, role: user.role, name: user.name, email: user.email, address: user.address } });
  } catch (err) {
    res.status(400).json({ error: err.details?.[0]?.message || err.message });
  }
});

router.post('/password', async (req, res) => {
  try {
    res.status(405).json({ error: 'Use /users/me/password with Bearer token' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
