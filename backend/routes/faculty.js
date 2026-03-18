const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all faculty (with department name and subject count)
router.get('/', async (req, res) => {
  try {
    const { search, department } = req.query;
    let query = `
      SELECT f.*, d.department_name,
        COUNT(DISTINCT fs.subject_id) AS subject_count
      FROM Faculty f
      LEFT JOIN Department d ON f.department_id = d.department_id
      LEFT JOIN Faculty_Subject fs ON f.faculty_id = fs.faculty_id
    `;
    const params = [];
    const conditions = [];

    if (search) {
      conditions.push('(f.name LIKE ? OR f.email LIKE ? OR f.designation LIKE ? OR f.faculty_id LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (department) {
      conditions.push('f.department_id = ?');
      params.push(department);
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' GROUP BY f.faculty_id ORDER BY f.name';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single faculty with their subjects
router.get('/:id', async (req, res) => {
  try {
    const [faculty] = await db.query(`
      SELECT f.*, d.department_name
      FROM Faculty f
      LEFT JOIN Department d ON f.department_id = d.department_id
      WHERE f.faculty_id = ?
    `, [req.params.id]);

    if (faculty.length === 0) return res.status(404).json({ error: 'Faculty not found' });

    const [subjects] = await db.query(`
      SELECT s.subject_id, s.subject_name, s.credits
      FROM Faculty_Subject fs
      JOIN Subject s ON fs.subject_id = s.subject_id
      WHERE fs.faculty_id = ?
    `, [req.params.id]);

    res.json({ ...faculty[0], subjects });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create faculty
router.post('/', async (req, res) => {
  const { name, email, phone, designation, experience_years, department_id } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO Faculty (name, email, phone, designation, experience_years, department_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name.trim(), email.trim(), phone || null, designation || null, experience_years || 0, department_id || null]
    );
    res.status(201).json({ faculty_id: result.insertId, name, email });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// PUT update faculty
router.put('/:id', async (req, res) => {
  const { name, email, phone, designation, experience_years, department_id } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }
  try {
    const [result] = await db.query(
      'UPDATE Faculty SET name=?, email=?, phone=?, designation=?, experience_years=?, department_id=? WHERE faculty_id=?',
      [name.trim(), email.trim(), phone || null, designation || null, experience_years || 0, department_id || null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Faculty not found' });
    res.json({ message: 'Faculty updated successfully' });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE faculty
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM Faculty WHERE faculty_id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Faculty not found' });
    res.json({ message: 'Faculty deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
