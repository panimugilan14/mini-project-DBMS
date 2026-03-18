const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all subjects (with department name)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, d.department_name 
      FROM Subject s
      LEFT JOIN Department d ON s.department_id = d.department_id
      ORDER BY s.subject_name
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single subject
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, d.department_name 
      FROM Subject s
      LEFT JOIN Department d ON s.department_id = d.department_id
      WHERE s.subject_id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Subject not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create subject
router.post('/', async (req, res) => {
  const { subject_name, credits, department_id } = req.body;
  if (!subject_name || credits === undefined) {
    return res.status(400).json({ error: 'subject_name and credits are required' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO Subject (subject_name, credits, department_id) VALUES (?, ?, ?)',
      [subject_name.trim(), credits, department_id || null]
    );
    res.status(201).json({ subject_id: result.insertId, subject_name, credits, department_id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update subject
router.put('/:id', async (req, res) => {
  const { subject_name, credits, department_id } = req.body;
  if (!subject_name || credits === undefined) {
    return res.status(400).json({ error: 'subject_name and credits are required' });
  }
  try {
    const [result] = await db.query(
      'UPDATE Subject SET subject_name = ?, credits = ?, department_id = ? WHERE subject_id = ?',
      [subject_name.trim(), credits, department_id || null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Subject not found' });
    res.json({ message: 'Subject updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE subject
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM Subject WHERE subject_id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Subject not found' });
    res.json({ message: 'Subject deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
