import mysql from 'mysql2/promise';
import { dbConfig } from './env.js';

const pool = mysql.createPool({
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  waitForConnections: true,
  connectionLimit: dbConfig.connectionLimit,
  queueLimit: 0,
  allowPublicKeyRetrieval: true,
  dateStrings: true,
  namedPlaceholders: true,
});

// Test connection
pool.getConnection()
  .then(conn => {
    console.log('Database connected');
    conn.release();
  })
  .catch(err => {
    console.error('Database connection failed:', err.message);
  });

// Helper function to execute queries
const query = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params);
  return rows;
};

// Helper function to get a single row
const queryOne = async (sql, params = []) => {
  const rows = await query(sql, params);
  return rows.length ? rows[0] : null;
};

// Helper function to get affected rows
const execute = async (sql, params = []) => {
  const result = await pool.execute(sql, params);
  return result[0];
};

// Helper function for transactions
const getConnection = async () => {
  return await pool.getConnection();
};

export {
  pool,
  query,
  queryOne,
  execute,
  getConnection,
};

export default pool;