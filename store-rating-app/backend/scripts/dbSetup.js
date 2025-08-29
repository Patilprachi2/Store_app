import dotenv from 'dotenv';
import { pool } from '../src/lib/db.js';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcrypt';

dotenv.config();

async function run() {
  const schema = fs.readFileSync(path.join(process.cwd(),'scripts','schema.sql'), 'utf-8');
  await pool.query(schema);
  console.log('Schema created');

  // Create seed users
  const adminPass = await bcrypt.hash('Admin@123!', 10);
  const ownerPass = await bcrypt.hash('Owner@123!', 10);
  const userPass  = await bcrypt.hash('User@123!', 10);

  const { rows: existing } = await pool.query('SELECT email FROM users WHERE email IN ($1,$2,$3)', ['admin@example.com','owner@example.com','user@example.com']);
  const existSet = new Set(existing.map(r=>r.email));

  if (!existSet.has('admin@example.com')) {
    await pool.query(`INSERT INTO users(name,email,address,password_hash,role) VALUES($1,$2,$3,$4,'ADMIN')`,
      ['System Administrator Demo','admin@example.com','1 Admin Way, Demo City',adminPass]);
  }
  let ownerId = null;
  if (!existSet.has('owner@example.com')) {
    const owner = await pool.query(`INSERT INTO users(name,email,address,password_hash,role) VALUES($1,$2,$3,$4,'OWNER') RETURNING id`,
      ['Store Owner Demo','owner@example.com','2 Owner Rd, Demo City',ownerPass]);
    ownerId = owner.rows[0].id;
  } else {
    const q = await pool.query('SELECT id FROM users WHERE email=$1', ['owner@example.com']);
    ownerId = q.rows[0]?.id;
  }
  const storeExists = await pool.query('SELECT id FROM stores WHERE email=$1', ['store@example.com']);
  if (storeExists.rowCount === 0) {
    await pool.query(`INSERT INTO stores(name,email,address,owner_id) VALUES($1,$2,$3,$4)`,
      ['Sample Store','store@example.com','100 Market St, Demo City',ownerId]);
  }

  if (!existSet.has('user@example.com')) {
    await pool.query(`INSERT INTO users(name,email,address,password_hash,role) VALUES($1,$2,$3,$4,'USER')`,
      ['Normal User Demo','user@example.com','3 User Ave, Demo City',userPass]);
  }

  console.log('Seed data inserted');
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
