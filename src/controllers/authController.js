const pool = require('../models/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'b249d7f7973e1e39e8a7b059add7b92ac05ccf1ffce39049a2cd367eff1410524587a6963c2138825b7979bb918ffe9ebdaece6a9e8e79271d0a5ddc1ac4f1dc';

async function register(req, res) {
  const { name, email, password, role } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'email and password required' });
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length) return res.status(400).json({ message: 'user exists' });
    const hash = await bcrypt.hash(password, 8);
    const [r] = await conn.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name||'', email, hash, role||'user']);
    res.json({ id: r.insertId, email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  } finally {
    conn.release();
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  const conn = await pool.getConnection();
  try {
    console.log('JWT_SECRET', JWT_SECRET)
    const [rows] = await conn.query('SELECT id,name,email,password,role FROM users WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'invalid credentials' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
    
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  } finally {
    conn.release();
  }
}

module.exports = { register, login };
