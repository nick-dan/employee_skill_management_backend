const pool = require('../models/db');
const fs = require('fs');
const { parse } = require('csv-parse');

async function listEmployees(req, res) {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT id,name,email,role FROM users LIMIT 100');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  } finally {
    conn.release();
  }
}

async function getEmployee(req, res) {
  const id = req.params.id;
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT id,name,email FROM users WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'not found' });
    // Example complex SQL with CTE (MySQL 8+)
    const [skills] = await conn.query(
      `WITH emp_skills AS (
         SELECT s.name skill_name, es.level, es.proficiency
         FROM employee_skills es
         JOIN skills s ON s.id = es.skill_id
         WHERE es.user_id = ?
       )
       SELECT * FROM emp_skills`, [id]);
    res.json({ user: rows[0], skills });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  } finally {
    conn.release();
  }
}

async function createEmployee(req, res) {
  const { name, email, password, role } = req.body;
  const conn = await pool.getConnection();
  try {
    const [r] = await conn.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name,email,password,role||'user']);
    res.json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  } finally {
    conn.release();
  }
}

async function bulkUploadCSV(req, res) {
  if (!req.file) return res.status(400).json({ message: 'file required' });
  const path = req.file.path;
  const conn = await pool.getConnection();
  try {
    const parser = fs.createReadStream(path).pipe(parse({ columns: true, trim: true }));
    const rows = [];
    for await (const record of parser) {
      rows.push(record);
    }
    // Example: insert rows (assumes columns: name,email,skill,level)
    for (const r of rows) {
      // upsert user
      const [u] = await conn.query('SELECT id FROM users WHERE email = ?', [r.email]);
      let uid;
      if (!u.length) {
        const [ins] = await conn.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [r.name, r.email, 'changeme', 'user']);
        uid = ins.insertId;
      } else uid = u[0].id;
      // upsert skill
      const [s] = await conn.query('SELECT id FROM skills WHERE name = ?', [r.skill]);
      let sid;
      if (!s.length) {
        const [si] = await conn.query('INSERT INTO skills (name) VALUES (?)', [r.skill]);
        sid = si.insertId;
      } else sid = s[0].id;
      await conn.query('INSERT INTO employee_skills (user_id, skill_id, level, proficiency) VALUES (?,?,?,?)', [uid, sid, r.level || null, r.proficiency || null]);
    }
    res.json({ inserted: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  } finally {
    conn.release();
    try { fs.unlinkSync(path); } catch(e){}
  }
}

module.exports = { listEmployees, createEmployee, getEmployee, bulkUploadCSV };
