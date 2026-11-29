import pool, { initDatabase } from './db.js';

async function seed() {
  await initDatabase();

  const products = [
    ['Packaging Boxes', 'WH-101', 'Packaging', 8, 20, 'Zone A-01'],
    ['Storage Bins', 'WH-205', 'Storage', 121, 25, 'Zone B-04'],
    ['Shipping Labels', 'WH-309', 'Supplies', 12, 30, 'Zone C-02'],
    ['Pallet Wraps', 'WH-412', 'Packaging', 260, 40, 'Zone A-03'],
    ['Kraft Mailers', 'WH-518', 'Packaging', 18, 25, 'Zone A-05'],
    ['Safety Gloves', 'WH-615', 'Safety', 0, 15, 'Zone D-01'],
    ['Bubble Wrap', 'WH-720', 'Packaging', 184, 30, 'Zone A-02'],
  ];

  for (const [name, sku, category, quantity, reorder, location] of products) {
    await pool.query(
      `INSERT INTO products (name, sku, category, quantity, reorder_level, location)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (sku) DO NOTHING`,
      [name, sku, category, quantity, reorder, location]
    );
  }

  const shipments = [
    ['SH-1001', 'Global Packaging', 'WH-101', 150, '2026-11-29', '10:30 AM', 'Zone A-01', 'Expected'],
    ['SH-1002', 'Prime Supplies', 'WH-309', 200, '2026-11-28', '02:15 PM', 'Zone C-02', 'In Transit'],
    ['SH-1003', 'Apex Industrial', 'WH-615', 100, '2026-11-27', '09:00 AM', 'Zone D-01', 'Delayed'],
  ];

  for (const s of shipments) {
    await pool.query(
      `INSERT INTO shipments (shipment_code, supplier, sku, units, expected_date, arrival_time, warehouse_zone, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (shipment_code) DO NOTHING`,
      s
    );
  }

  const orders = [
    ['ORD-2001', 'Rahul Sharma', 'WH-205', 5, '2026-11-25', '2026-11-26', '2026-11-29', 'Delivered'],
    ['ORD-2002', 'Priya Nair', 'WH-720', 3, '2026-11-27', '2026-11-28', '2026-12-01', 'Pending'],
    ['ORD-2003', 'Arjun Verma', 'WH-412', 4, '2026-11-26', '2026-11-27', '2026-11-30', 'Dispatched'],
  ];

  for (const o of orders) {
    await pool.query(
      `INSERT INTO orders (order_code, customer_name, sku, units, order_date, dispatch_date, delivery_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (order_code) DO NOTHING`,
      o
    );
  }

  console.log('Seed data inserted successfully.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});