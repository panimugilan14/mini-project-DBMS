const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all assignments globally
router.get('/all', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT fs.faculty_id, fs.subject_id, fs.assigned_at,
             f.name AS faculty_name, f.designation,
             s.subject_name, s.credits,
             d.department_name
      FROM Faculty_Subject fs
      JOIN Faculty f ON fs.faculty_id = f.faculty_id
      JOIN Subject s ON fs.subject_id = s.subject_id
      LEFT JOIN Department d ON s.department_id = d.department_id
      ORDER BY d.department_name, f.name, s.subject_name
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET subjects assigned to a faculty
router.get('/:facultyId', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.subject_id, s.subject_name, s.credits, d.department_name
      FROM Faculty_Subject fs
      JOIN Subject s ON fs.subject_id = s.subject_id
      LEFT JOIN Department d ON s.department_id = d.department_id
      WHERE fs.faculty_id = ?
    `, [req.params.facultyId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST assign subjects to a faculty (replaces existing assignments)
router.post('/', async (req, res) => {
  const { faculty_id, subject_ids } = req.body;
  if (!faculty_id || !Array.isArray(subject_ids)) {
    return res.status(400).json({ error: 'faculty_id and subject_ids (array) are required' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Remove old assignments for this faculty
    await conn.query('DELETE FROM Faculty_Subject WHERE faculty_id = ?', [faculty_id]);

    // Insert new assignments
    if (subject_ids.length > 0) {
      const values = subject_ids.map(sid => [faculty_id, sid]);
      await conn.query('INSERT INTO Faculty_Subject (faculty_id, subject_id) VALUES ?', [values]);
    }

    await conn.commit();
    res.json({ message: `Assigned ${subject_ids.length} subject(s) to faculty ${faculty_id}` });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// DELETE a single subject assignment
router.delete('/:facultyId/:subjectId', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM Faculty_Subject WHERE faculty_id = ? AND subject_id = ?',
      [req.params.facultyId, req.params.subjectId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Assignment not found' });
    res.json({ message: 'Subject unassigned successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
