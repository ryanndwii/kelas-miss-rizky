import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from '../db.js';

dotenv.config();

const app = express();
app.use(cors());

// Naikkan limit agar bisa menampung data berkas Base64 di serverless
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 1. STATS
app.get('/api/stats', async (req, res) => {
  try {
    const [[studentCounts]] = await db.query(`
      SELECT 
        COUNT(*) AS total_students,
        SUM(CASE WHEN status = 'Aktif' THEN 1 ELSE 0 END) AS active_students,
        SUM(CASE WHEN status = 'Nonaktif' THEN 1 ELSE 0 END) AS inactive_students
      FROM students
    `);

    const [[allStats]] = await db.query(`
      SELECT 
        COUNT(*) AS all_sessions,
        COALESCE(SUM(duration_minutes), 0) AS all_total_minutes
      FROM student_activities
    `);

    const totalMin = parseInt(allStats.all_total_minutes, 10) || 0;

    res.json({
      totalStudents: parseInt(studentCounts.total_students, 10) || 0,
      activeStudents: parseInt(studentCounts.active_students, 10) || 0,
      inactiveStudents: parseInt(studentCounts.inactive_students, 10) || 0,
      monthSessions: parseInt(allStats.all_sessions, 10) || 0,
      monthMinutes: totalMin,
      monthHours: Math.round(totalMin / 60),
      allSessions: parseInt(allStats.all_sessions, 10) || 0,
      allMinutes: totalMin,
      allHours: Math.round(allMin / 60)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. MURID (Fix Tambah Murid & Sinkronisasi Materi Default)
app.get('/api/students', async (req, res) => {
  try {
    const [students] = await db.query('SELECT * FROM students ORDER BY id DESC');
    
    const detailedStudents = await Promise.all(
      students.map(async (student) => {
        const [activities] = await db.query(
          'SELECT id, session_day AS day, session_date AS date, session_month AS month, title, description AS `desc`, duration_minutes AS duration FROM student_activities WHERE student_id = ? ORDER BY id DESC',
          [student.id]
        );
        const [materials] = await db.query(
          'SELECT id, title, status FROM student_materials WHERE student_id = ? ORDER BY id ASC',
          [student.id]
        );

        const totalMinutes = activities.reduce((acc, act) => acc + (parseInt(act.duration, 10) || 0), 0);

        return {
          id: student.id,
          name: student.name,
          grade: student.grade,
          avatar: student.avatar_type,
          status: student.status,
          totalSessions: activities.length,
          totalMinutes: totalMinutes,
          totalHours: Math.round(totalMinutes / 60),
          monthSessions: activities.length,
          monthMinutes: totalMinutes,
          monthHours: Math.round(totalMinutes / 60),
          activities: activities || [],
          materials: materials || []
        };
      })
    );

    res.json(detailedStudents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/students', async (req, res) => {
  const { name, grade, avatar } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO students (name, grade, avatar_type, status) VALUES (?, ?, ?, ?)',
      [name, grade, avatar || 'rabbit', 'Aktif']
    );

    const studentId = result.insertId;

    // Masukkan materi default
    const defaultMaterials = [
      ['Huruf vokal', 'Dikuasai'],
      ['Menulis nama', 'Dipelajari'],
      ['Angka 1–20', 'Perlu diulang'],
      ['Penjumlahan', 'Dipelajari']
    ];
    for (const [title, status] of defaultMaterials) {
      await db.query(
        'INSERT INTO student_materials (student_id, title, status) VALUES (?, ?, ?)',
        [studentId, title, status]
      );
    }

    res.json({ id: studentId, name, grade, avatar: avatar || 'rabbit', status: 'Aktif' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  const studentId = parseInt(req.params.id, 10);
  try {
    await db.query('DELETE FROM student_activities WHERE student_id = ?', [studentId]);
    await db.query('DELETE FROM student_materials WHERE student_id = ?', [studentId]);
    await db.query('DELETE FROM students WHERE id = ?', [studentId]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. AKTIVITAS
app.post('/api/students/:id/activities', async (req, res) => {
  const studentId = req.params.id;
  const { title, desc, duration, day, date, month } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO student_activities (student_id, title, description, duration_minutes, session_day, session_date, session_month) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [studentId, title, desc, parseInt(duration, 10) || 60, day, date, month]
    );
    res.json({ id: result.insertId, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/activities/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM student_activities WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. MATERI SISWA
app.post('/api/students/:studentId/materials', async (req, res) => {
  const { studentId } = req.params;
  const { title, status } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO student_materials (student_id, title, status) VALUES (?, ?, ?)',
      [studentId, title, status || 'Dipelajari']
    );
    res.json({ id: result.insertId, title, status: status || 'Dipelajari' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/students/:studentId/materials/:materialId', async (req, res) => {
  const { studentId, materialId } = req.params;
  const { title, status } = req.body;
  try {
    if (title) {
      await db.query(
        'UPDATE student_materials SET title = ?, status = ? WHERE id = ? AND student_id = ?',
        [title, status, materialId, studentId]
      );
    } else {
      await db.query(
        'UPDATE student_materials SET status = ? WHERE id = ? AND student_id = ?',
        [status, materialId, studentId]
      );
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/students/:studentId/materials/:materialId', async (req, res) => {
  try {
    await db.query('DELETE FROM student_materials WHERE id = ? AND student_id = ?', [req.params.materialId, req.params.studentId]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. KATEGORI MATERI
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name FROM material_categories ORDER BY id ASC');
    res.json(rows);
  } catch (error) {
    res.json([]);
  }
});

app.post('/api/categories', async (req, res) => {
  const { name } = req.body;
  try {
    if (!name) return res.status(400).json({ error: 'Nama kategori wajib diisi' });
    const [result] = await db.query('INSERT IGNORE INTO material_categories (name) VALUES (?)', [name.trim()]);
    res.json({ id: result.insertId, name: name.trim() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM material_categories WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. MATERI UTAMA (Mendukung Base64 Langsung Tanpa Multer ke Disk)
app.get('/api/materials', async (req, res) => {
  try {
    const [materials] = await db.query(`
      SELECT id, title, category, file_type AS type, file_path AS filePath, file_name AS fileName, bg_color AS bg, text_color AS text 
      FROM materials ORDER BY id DESC
    `);
    res.json(materials);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/materials/upload', async (req, res) => {
  const { title, category, type, fileData, fileName, bg, text } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO materials (title, category, file_type, file_path, file_name, bg_color, text_color) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, category, type || 'PDF', fileData || null, fileName || null, bg, text]
    );
    res.json({ id: result.insertId, title, category, type, filePath: fileData, fileName, bg, text });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/materials/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM materials WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default app;