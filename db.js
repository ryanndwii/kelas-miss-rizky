import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const isRemote = process.env.DB_HOST && process.env.DB_HOST !== 'localhost' && process.env.DB_HOST !== '127.0.0.1';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || (isRemote ? 4000 : 3307),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'test',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // TiDB Cloud wajib mengaktifkan SSL dengan TLS v1.2 ke atas
  ssl: isRemote
    ? {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
      }
    : undefined
});

pool.getConnection()
  .then((conn) => {
    console.log(`✅ Berhasil terhubung ke database: ${process.env.DB_NAME || 'test'} (${process.env.DB_HOST || 'localhost'})`);
    conn.release();
  })
  .catch((err) => {
    console.error('❌ Gagal terhubung ke database MySQL / TiDB Cloud:', err.message);
  });

export default pool;