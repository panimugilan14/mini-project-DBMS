const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

let dbInstance = null;

async function connectDb() {
  if (!dbInstance) {
    dbInstance = await open({
      filename: './database.sqlite',
      driver: sqlite3.Database
    });

    console.log('✅ Connected to SQLite database');

    // Enable foreign keys
    await dbInstance.run('PRAGMA foreign_keys = ON');

    // Create tables (SQLite dialect)
    await dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS Department (
          department_id INTEGER PRIMARY KEY AUTOINCREMENT,
          department_name TEXT NOT NULL,
          hod_name TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS Subject (
          subject_id INTEGER PRIMARY KEY AUTOINCREMENT,
          subject_name TEXT NOT NULL,
          credits INTEGER NOT NULL DEFAULT 3,
          department_id INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (department_id) REFERENCES Department(department_id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS Faculty (
          faculty_id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          phone TEXT,
          designation TEXT,
          experience_years INTEGER DEFAULT 0,
          department_id INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (department_id) REFERENCES Department(department_id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS Faculty_Subject (
          faculty_id INTEGER NOT NULL,
          subject_id INTEGER NOT NULL,
          assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (faculty_id, subject_id),
          FOREIGN KEY (faculty_id) REFERENCES Faculty(faculty_id) ON DELETE CASCADE,
          FOREIGN KEY (subject_id) REFERENCES Subject(subject_id) ON DELETE CASCADE
      );
    `);

    // Seed data if empty
    const { count } = await dbInstance.get('SELECT COUNT(*) as count FROM Department');
    if (count === 0) {
      const depts = [
        ['Computer Science & Engineering', 'Dr. Anita Sharma'],
        ['Electronics & Communication', 'Dr. Rajesh Kumar'],
        ['Mechanical Engineering', 'Dr. Priya Nair']
      ];
      const stmtDept = await dbInstance.prepare('INSERT INTO Department (department_name, hod_name) VALUES (?, ?)');
      for (const d of depts) await stmtDept.run(d);
      await stmtDept.finalize();

      const subs = [
        ['Data Structures', 4, 1], ['Database Management Systems', 3, 1],
        ['Digital Electronics', 4, 2], ['Thermodynamics', 4, 3]
      ];
      const stmtSub = await dbInstance.prepare('INSERT INTO Subject (subject_name, credits, department_id) VALUES (?, ?, ?)');
      for (const s of subs) await stmtSub.run(s);
      await stmtSub.finalize();

      const facs = [
        ['Dr. Kavitha Menon', 'kavitha.menon@college.edu', '9876543210', 'Professor', 15, 1],
        ['Ms. Deepa Raj', 'deepa.raj@college.edu', '9876543212', 'Associate Professor', 10, 2],
        ['Dr. Vivek Singh', 'vivek.singh@college.edu', '9876543213', 'Professor', 20, 3]
      ];
      const stmtFac = await dbInstance.prepare('INSERT INTO Faculty (name, email, phone, designation, experience_years, department_id) VALUES (?, ?, ?, ?, ?, ?)');
      for (const f of facs) await stmtFac.run(f);
      await stmtFac.finalize();

      const asmts = [[1, 1], [1, 2], [2, 3], [3, 4]];
      const stmtAsmt = await dbInstance.prepare('INSERT INTO Faculty_Subject (faculty_id, subject_id) VALUES (?, ?)');
      for (const a of asmts) await stmtAsmt.run(a);
      await stmtAsmt.finalize();

      console.log('🌱 Seed data inserted into SQLite.');
    }
  }
  return dbInstance;
}

// Wrapper to map mysql2 API calls (.query() returning [rows]) to SQLite API calls (.all(), .run())
const db = {
  async query(sql, params = []) {
    const conn = await connectDb();
    const type = sql.trim().toUpperCase().split(' ')[0];
    if (type === 'SELECT') {
      const rows = await conn.all(sql, params);
      return [rows]; // Wrap in array to match mysql2 [rows, fields]
    } else {
      const result = await conn.run(sql, params);
      return [{ insertId: result.lastID, affectedRows: result.changes }];
    }
  },
  async getConnection() {
    return {
      beginTransaction: async () => {}, // mock
      query: async (sql, params) => {
        // Only Faculty-Subject transaction does array of arrays: `VALUES ?`, [[f, s], [f, s]]
        if (sql.includes('VALUES ?')) {
             const conn = await connectDb();
             const stmt = await conn.prepare(sql.replace('VALUES ?', 'VALUES (?, ?)'));
             try {
                // params is [[ [f1, s1], [f2, s2] ]] in mysql2
                // we iterate over params[0]
                for (let i = 0; i < params[0].length; i++) {
                   await stmt.run(params[0][i]);
                }
             } finally {
                await stmt.finalize();
             }
             return [{ affectedRows: params[0].length }];
        } else {
            return await db.query(sql, params);
        }
      },
      commit: async () => {}, // mock
      rollback: async () => {}, // mock
      release: () => {} // mock
    };
  }
};

// Initialize connection immediately to create db if not exists
connectDb().catch(console.error);

module.exports = db;
