import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      sku VARCHAR(40) UNIQUE NOT NULL,
      category VARCHAR(60) NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      reorder_level INTEGER NOT NULL DEFAULT 15,
      location VARCHAR(40) NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS shipments (
      id SERIAL PRIMARY KEY,
      shipment_code VARCHAR(40) UNIQUE NOT NULL,
      supplier VARCHAR(120) NOT NULL,
      sku VARCHAR(40) NOT NULL,
      units INTEGER NOT NULL,
      expected_date DATE NOT NULL,
      arrival_time VARCHAR(20) NOT NULL,
      warehouse_zone VARCHAR(40) NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'Expected'
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      order_code VARCHAR(40) UNIQUE NOT NULL,
      customer_name VARCHAR(120) NOT NULL,
      sku VARCHAR(40) NOT NULL,
      units INTEGER NOT NULL,
      order_date DATE NOT NULL,
      dispatch_date DATE,
      delivery_date DATE,
      status VARCHAR(30) NOT NULL DEFAULT 'Pending'
    );
  `);

  console.log('Database tables ready.');
}

export default pool;