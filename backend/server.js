const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/departments', require('./routes/departments'));
app.use('/api/faculty', require('./routes/faculty'));
app.use('/api/subjects', require('./routes/subjects'));
app.use('/api/assign-subjects', require('./routes/assignSubjects'));

// Dashboard summary route
app.get('/api/dashboard', async (req, res) => {
  try {
    const [[{ total_faculty }]] = await db.query('SELECT COUNT(*) AS total_faculty FROM Faculty');
    const [[{ total_departments }]] = await db.query('SELECT COUNT(*) AS total_departments FROM Department');
    const [[{ total_subjects }]] = await db.query('SELECT COUNT(*) AS total_subjects FROM Subject');
    const [[{ total_assignments }]] = await db.query('SELECT COUNT(*) AS total_assignments FROM Faculty_Subject');

    // Recent faculty
    const [recent_faculty] = await db.query(`
      SELECT f.name, f.designation, d.department_name
      FROM Faculty f
      LEFT JOIN Department d ON f.department_id = d.department_id
      ORDER BY f.created_at DESC LIMIT 5
    `);

    // Department faculty count
    const [dept_stats] = await db.query(`
      SELECT d.department_name, COUNT(f.faculty_id) AS faculty_count
      FROM Department d
      LEFT JOIN Faculty f ON d.department_id = f.department_id
      GROUP BY d.department_id
      ORDER BY faculty_count DESC
    `);

    res.json({
      total_faculty,
      total_departments,
      total_subjects,
      total_assignments,
      recent_faculty,
      dept_stats,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Faculty Management API is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/api/dashboard`);
});
