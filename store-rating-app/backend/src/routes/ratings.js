import { Router } from 'express';
import Joi from 'joi';
import { requireAuth } from '../middleware/auth.js';
import { pool } from '../lib/db.js';
import { ratingValue } from '../lib/validators.js';

const router = Router();

router.post('/:storeId', requireAuth, async (req, res) => {
  try {
    const { rating } = await Joi.object({ rating: ratingValue }).validateAsync(req.body);
    const storeId = parseInt(req.params.storeId,10);
    await pool.query(`
      INSERT INTO ratings(user_id, store_id, rating)
      VALUES($1,$2,$3)
      ON CONFLICT (user_id, store_id) DO UPDATE SET rating=EXCLUDED.rating, updated_at=NOW()
    `, [req.user.id, storeId, rating]);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.details?.[0]?.message || e.message });
  }
});

export default router;
