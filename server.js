import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Buat folder uploads otomatis jika belum ada
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Buka akses static ke folder uploads agar file bisa langsung dibuka via URL
app.use('/uploads', express.static(uploadDir));

// Konfigurasi Multer untuk penyimpanan file asli
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + ext);
  }
});
const upload = multer({ storage });

// Inisialisasi tabel kategori materi
(async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS material_categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE
      )
    `);
    const defaultCats = ['Berhitung', 'Membaca', 'Berdoa', 'Menulis', 'Kreativitas'];
    for (const cat of defaultCats) {
      await db.query(`INSERT IGNORE INTO material_categories (name) VALUES (?)`, [cat]);
    }
  } catch (e) {
    console.error('Inisialisasi kategori error:', e.message);
  }
})();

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

    const queryMonth = req.query.month || '';
    let monthSessions = allStats.all_sessions;
    let monthMinutes = allStats.all_total_minutes;

    if (queryMonth) {
      const [[mStats]] = await db.query(`
        SELECT 
          COUNT(*) AS m_sessions,
          COALESCE(SUM(duration_minutes), 0) AS m_minutes
        FROM student_activities
        WHERE session_month LIKE ?
      `, [`%${queryMonth}%`]);
      monthSessions = mStats.m_sessions;
      monthMinutes = mStats.m_minutes;
    }

    const totalMin = parseInt(monthMinutes, 10) || 0;
    const allMin = parseInt(allStats.all_total_minutes, 10) || 0;

    res.json({
      totalStudents: parseInt(studentCounts.total_students, 10) || 0,
      activeStudents: parseInt(studentCounts.active_students, 10) || 0,
      inactiveStudents: parseInt(studentCounts.inactive_students, 10) || 0,
      monthSessions: parseInt(monthSessions, 10) || 0,
      monthMinutes: totalMin,
      monthHours: Math.round(totalMin / 60),
      allSessions: parseInt(allStats.all_sessions, 10) || 0,
      allMinutes: allMin,
      allHours: Math.round(allMin / 60)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. MURID: GET ALL
app.get('/api/students', async (req, res) => {
  try {
    const [students] = await db.query('SELECT * FROM students ORDER BY id DESC');
    
    const detailedStudents = await Promise.all(
      students.map(async (student) => {
        const [activities] = await db.query(
          'SELECT id, session_day AS day, session_date AS date, session_month AS month, title, description AS `desc`, duration_minutes AS duration FROM student_activities WHERE student_id = ? ORDER BY id DESC',
          [student.id]
        );
        let [materials] = await db.query(
          'SELECT id, title, status FROM student_materials WHERE student_id = ? ORDER BY id ASC',
          [student.id]
        );

        if (!materials || materials.length === 0) {
          const defaultMaterials = [
            ['Huruf vokal', 'Dikuasai'],
            ['Menulis nama', 'Dipelajari'],
            ['Angka 1–20', 'Perlu diulang'],
            ['Penjumlahan', 'Dipelajari'],
            ['Doa sebelum makan', 'Dikuasai'],
            ['Huruf konsonan', 'Belum dipelajari']
          ];
          for (const [title, status] of defaultMaterials) {
            await db.query(
              'INSERT INTO student_materials (student_id, title, status) VALUES (?, ?, ?)',
              [student.id, title, status]
            );
          }
          const [seeded] = await db.query('SELECT id, title, status FROM student_materials WHERE student_id = ?', [student.id]);
          materials = seeded;
        }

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
          activities,
          materials
        };
      })
    );

    res.json(detailedStudents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// MURID: CREATE
app.post('/api/students', async (req, res) => {
  const { name, grade, avatar } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO students (name, grade, avatar_type, status) VALUES (?, ?, ?, ?)',
      [name, grade, avatar || 'rabbit', 'Aktif']
    );

    const defaultMaterials = [
      ['Huruf vokal', 'Dikuasai'],
      ['Menulis nama', 'Dipelajari'],
      ['Angka 1–20', 'Perlu diulang'],
      ['Penjumlahan', 'Dipelajari'],
      ['Doa sebelum makan', 'Dikuasai'],
      ['Huruf konsonan', 'Belum dipelajari']
    ];
    for (const [title, status] of defaultMaterials) {
      await db.query(
        'INSERT INTO student_materials (student_id, title, status) VALUES (?, ?, ?)',
        [result.insertId, title, status]
      );
    }

    res.json({ id: result.insertId, name, grade, avatar, status: 'Aktif' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// MURID: UPDATE
app.put('/api/students/:id', async (req, res) => {
  const { id } = req.params;
  const { name, grade, avatar, status } = req.body;
  try {
    await db.query(
      'UPDATE students SET name = ?, grade = ?, avatar_type = ?, status = ? WHERE id = ?',
      [name, grade, avatar, status || 'Aktif', id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// MURID: DELETE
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

// 3. AKTIVITAS SISWA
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

app.put('/api/activities/:id', async (req, res) => {
  const { id } = req.params;
  const { title, desc, duration, day, date, month } = req.body;
  try {
    await db.query(
      'UPDATE student_activities SET title = ?, description = ?, duration_minutes = ?, session_day = ?, session_date = ?, session_month = ? WHERE id = ?',
      [title, desc, parseInt(duration, 10) || 60, day, date, month, id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/activities/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM student_activities WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. MATERI SISWA (CRUD)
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
  const { studentId, materialId } = req.params;
  try {
    await db.query('DELETE FROM student_materials WHERE id = ? AND student_id = ?', [materialId, studentId]);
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
    res.json([
      { id: 1, name: 'Berhitung' },
      { id: 2, name: 'Membaca' },
      { id: 3, name: 'Berdoa' },
      { id: 4, name: 'Menulis' },
      { id: 5, name: 'Kreativitas' }
    ]);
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

app.put('/api/categories/:id', async (req, res) => {
  const { id } = req.params;
  const { name, oldName } = req.body;
  try {
    await db.query('UPDATE material_categories SET name = ? WHERE id = ?', [name.trim(), id]);
    if (oldName) {
      await db.query('UPDATE materials SET category = ? WHERE category = ?', [name.trim(), oldName]);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM material_categories WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. MATERI UTAMA: UPLOAD FILE FISIK & BUKA FILE
app.get('/api/materials', async (req, res) => {
  try {
    const [materials] = await db.query(`
      SELECT 
        id, 
        title, 
        category, 
        file_type AS type, 
        file_path AS filePath, 
        file_name AS fileName, 
        bg_color AS bg, 
        text_color AS text 
      FROM materials 
      ORDER BY id DESC
    `);
    res.json(materials);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint Upload Menggunakan Multer (Mendukung File Fisik Apa Saja)
app.post('/api/materials/upload', upload.single('file'), async (req, res) => {
  const { title, category, type, bg, text } = req.body;
  try {
    let filePath = null;
    let fileName = null;

    if (req.file) {
      filePath = `/uploads/${req.file.filename}`;
      fileName = req.file.originalname;
    }

    const [result] = await db.query(
      'INSERT INTO materials (title, category, file_type, file_path, file_name, bg_color, text_color) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, category, type || 'PDF', filePath, fileName, bg || 'bg-[#FCE1EB]', text || 'text-[#F472B6]']
    );

    res.json({
      id: result.insertId,
      title,
      category,
      type,
      filePath,
      fileName,
      bg,
      text
    });
  } catch (error) {
    console.error('Error saat upload materi:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/materials/:id', upload.single('file'), async (req, res) => {
  const { id } = req.params;
  const { title, category, type, bg, text } = req.body;
  try {
    if (req.file) {
      const filePath = `/uploads/${req.file.filename}`;
      const fileName = req.file.originalname;
      await db.query(
        'UPDATE materials SET title = ?, category = ?, file_type = ?, file_path = ?, file_name = ?, bg_color = ?, text_color = ? WHERE id = ?',
        [title, category, type, filePath, fileName, bg, text, id]
      );
    } else {
      await db.query(
        'UPDATE materials SET title = ?, category = ?, file_type = ?, bg_color = ?, text_color = ? WHERE id = ?',
        [title, category, type, bg, text, id]
      );
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/materials/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [[mat]] = await db.query('SELECT file_path FROM materials WHERE id = ?', [id]);
    if (mat && mat.file_path) {
      const fullPath = path.join(__dirname, mat.file_path);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    await db.query('DELETE FROM materials WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 API Server aktif di http://localhost:${PORT}`);
});