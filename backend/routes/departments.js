const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all departments
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Department ORDER BY department_name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single department by ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Department WHERE department_id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Department not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create department
router.post('/', async (req, res) => {
  const { department_name, hod_name } = req.body;
  if (!department_name || !hod_name) {
    return res.status(400).json({ error: 'department_name and hod_name are required' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO Department (department_name, hod_name) VALUES (?, ?)',
      [department_name.trim(), hod_name.trim()]
    );
    res.status(201).json({ department_id: result.insertId, department_name, hod_name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update department
router.put('/:id', async (req, res) => {
  const { department_name, hod_name } = req.body;
  if (!department_name || !hod_name) {
    return res.status(400).json({ error: 'department_name and hod_name are required' });
  }
  try {
    const [result] = await db.query(
      'UPDATE Department SET department_name = ?, hod_name = ? WHERE department_id = ?',
      [department_name.trim(), hod_name.trim(), req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Department not found' });
    res.json({ message: 'Department updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE department
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM Department WHERE department_id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Department not found' });
    res.json({ message: 'Department deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
