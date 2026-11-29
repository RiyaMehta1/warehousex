import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool, { initDatabase } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'WarehouseX API' });
});


app.get('/api/dashboard', async (req, res) => {
  try {
    const productsRes = await pool.query('SELECT * FROM products');
    const shipmentsRes = await pool.query('SELECT * FROM shipments');
    const ordersRes = await pool.query('SELECT * FROM orders');

    const products = productsRes.rows;
    const shipments = shipmentsRes.rows;
    const orders = ordersRes.rows;

    const totalProducts = products.length;
    const availableStock = products.reduce((sum, p) => sum + Number(p.quantity), 0);
    const incomingShipmentsCount = shipments.filter((s) => s.status !== 'Received').length;

    // Classify stock status dynamically based on quantity vs reorder_level
    const enrichedProducts = products.map((p) => {
      let stockStatus = 'In Stock';
      if (p.quantity === 0) stockStatus = 'Out of Stock';
      else if (p.quantity <= Math.max(8, Math.floor(p.reorder_level * 0.35))) stockStatus = 'Critical';
      else if (p.quantity <= p.reorder_level) stockStatus = 'Low';
      return { ...p, stockStatus };
    });

    const lowStockAlerts = enrichedProducts.filter(
      (p) => p.stockStatus === 'Critical' || p.stockStatus === 'Low' || p.stockStatus === 'Out of Stock'
    );

    const maxWarehouseCapacity = 1000;
    const capacityPercent = Math.min(100, Math.round((availableStock / maxWarehouseCapacity) * 100));

    // 7-day movement series for the Overview chart
    const movement7Days = [
      { day: 'Mon', inbound: 45, outbound: 30 },
      { day: 'Tue', inbound: 60, outbound: 42 },
      { day: 'Wed', inbound: 38, outbound: 50 },
      { day: 'Thu', inbound: 72, outbound: 48 },
      { day: 'Fri', inbound: 55, outbound: 35 },
      { day: 'Sat', inbound: 80, outbound: 62 },
      { day: 'Sun', inbound: 40, outbound: 28 },
    ];

    res.json({
      kpis: {
        totalProducts,
        availableStock,
        incomingShipments: incomingShipmentsCount,
        lowStockAlertsCount: lowStockAlerts.length,
      },
      capacity: {
        occupiedPercent: capacityPercent,
        availablePercent: 100 - capacityPercent,
        availableStock,
        maxWarehouseCapacity,
      },
      movement7Days,
      lowStockAlerts,
      totalOrders: orders.length,
    });
  } catch (err) {
    console.error('GET /api/dashboard error:', err);
    res.status(500).json({ error: 'Failed to load dashboard summary' });
  }
});


app.get('/api/products', async (req, res) => {
  try {
    const { search = '', category = 'All', status = 'All' } = req.query;
    const result = await pool.query('SELECT * FROM products ORDER BY id ASC');

    let items = result.rows.map((p) => {
      let stockStatus = 'In Stock';
      if (p.quantity === 0) stockStatus = 'Out of Stock';
      else if (p.quantity <= Math.max(8, Math.floor(p.reorder_level * 0.35))) stockStatus = 'Critical';
      else if (p.quantity <= p.reorder_level) stockStatus = 'Low';
      return { ...p, stockStatus };
    });

    const summary = {
      totalSkus: items.length,
      inStock: items.filter((i) => i.stockStatus === 'In Stock').length,
      lowStock: items.filter((i) => i.stockStatus === 'Low' || i.stockStatus === 'Critical').length,
      outOfStock: items.filter((i) => i.stockStatus === 'Out of Stock').length,
    };

    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (i) => i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)
      );
    }

    if (category !== 'All') {
      items = items.filter((i) => i.category.toLowerCase() === category.toLowerCase());
    }

    if (status !== 'All') {
      items = items.filter((i) => i.stockStatus.toLowerCase() === status.toLowerCase());
    }

    res.json({ summary, products: items });
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, sku, category, quantity, reorder_level = 20, location } = req.body;

    if (!name || !sku || !category || quantity === undefined || !location) {
      return res.status(400).json({ error: 'name, sku, category, quantity, and location are required' });
    }

    const insertRes = await pool.query(
      `INSERT INTO products (name, sku, category, quantity, reorder_level, location)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name.trim(), sku.trim().toUpperCase(), category.trim(), Number(quantity), Number(reorder_level), location.trim()]
    );

    res.status(201).json(insertRes.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A product with this SKU already exists' });
    }
    console.error('POST /api/products error:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const delRes = await pool.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
    if (delRes.rowCount === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ deleted: true, product: delRes.rows[0] });
  } catch (err) {
    console.error('DELETE /api/products/:id error:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});


app.get('/api/shipments', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM shipments ORDER BY id DESC');
    const shipments = result.rows;

    const counts = {
      expectedToday: shipments.filter((s) => s.status === 'Expected').length,
      inTransit: shipments.filter((s) => s.status === 'In Transit').length,
      receivedToday: shipments.filter((s) => s.status === 'Received').length,
      delayed: shipments.filter((s) => s.status === 'Delayed').length,
    };

    res.json({ counts, shipments });
  } catch (err) {
    console.error('GET /api/shipments error:', err);
    res.status(500).json({ error: 'Failed to load shipments' });
  }
});

app.post('/api/shipments', async (req, res) => {
  try {
    const {
      shipment_code,
      supplier,
      sku,
      units,
      expected_date,
      arrival_time = '11:00 AM',
      warehouse_zone,
      status = 'Expected',
    } = req.body;

    if (!shipment_code || !supplier || !sku || !units || !expected_date || !warehouse_zone) {
      return res.status(400).json({ error: 'Missing required shipment fields' });
    }

    const insertRes = await pool.query(
      `INSERT INTO shipments (shipment_code, supplier, sku, units, expected_date, arrival_time, warehouse_zone, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        shipment_code.trim().toUpperCase(),
        supplier.trim(),
        sku.trim().toUpperCase(),
        Number(units),
        expected_date,
        arrival_time,
        warehouse_zone.trim(),
        status,
      ]
    );

    res.status(201).json(insertRes.rows[0]);
  } catch (err) {
    console.error('POST /api/shipments error:', err);
    res.status(500).json({ error: 'Failed to record shipment' });
  }
});

// Mark shipment as Received and automatically add units to inventory
app.patch('/api/shipments/:id/receive', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const shipRes = await client.query('SELECT * FROM shipments WHERE id = $1', [id]);
    if (shipRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Shipment not found' });
    }

    const shipment = shipRes.rows[0];
    if (shipment.status === 'Received') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Shipment is already marked as Received' });
    }

    const updatedShip = await client.query(
      `UPDATE shipments SET status = 'Received' WHERE id = $1 RETURNING *`,
      [id]
    );

    await client.query(
      `UPDATE products
       SET quantity = quantity + $1, updated_at = CURRENT_TIMESTAMP
       WHERE sku = $2`,
      [Number(shipment.units), shipment.sku]
    );

    await client.query('COMMIT');
    res.json({ shipment: updatedShip.rows[0], message: 'Stock updated from incoming shipment' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('PATCH /api/shipments/:id/receive error:', err);
    res.status(500).json({ error: 'Failed to mark shipment as received' });
  } finally {
    client.release();
  }
});


app.get('/api/orders', async (req, res) => {
  try {
    const { search = '', status = 'All' } = req.query;
    const result = await pool.query('SELECT * FROM orders ORDER BY id DESC');
    let orders = result.rows;

    const counts = {
      pendingOrders: orders.filter((o) => o.status === 'Pending').length,
      beingPacked: orders.filter((o) => o.status === 'Being Packed').length,
      dispatchedToday: orders.filter((o) => o.status === 'Dispatched' || o.status === 'Delivered').length,
      delayedOrders: orders.filter((o) => o.status === 'Delayed').length,
    };

    if (search.trim()) {
      const q = search.toLowerCase();
      orders = orders.filter(
        (o) =>
          o.order_code.toLowerCase().includes(q) ||
          o.customer_name.toLowerCase().includes(q) ||
          o.sku.toLowerCase().includes(q)
      );
    }

    if (status !== 'All') {
      orders = orders.filter((o) => o.status.toLowerCase() === status.toLowerCase());
    }

    res.json({ counts, orders });
  } catch (err) {
    console.error('GET /api/orders error:', err);
    res.status(500).json({ error: 'Failed to load orders' });
  }
});

// Create an outgoing order and deduct units from inventory
app.post('/api/orders', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      order_code,
      customer_name,
      sku,
      units,
      order_date,
      dispatch_date = null,
      delivery_date = null,
      status = 'Pending',
    } = req.body;

    if (!order_code || !customer_name || !sku || !units || !order_date) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'order_code, customer_name, sku, units, and order_date are required' });
    }

    const qtyNeeded = Number(units);
    const prodRes = await client.query('SELECT * FROM products WHERE sku = $1', [sku.trim().toUpperCase()]);

    if (prodRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: `SKU ${sku} not found in inventory` });
    }

    const product = prodRes.rows[0];
    if (product.quantity < qtyNeeded) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: `Insufficient stock for ${product.name} (${product.sku}). Available: ${product.quantity}, Requested: ${qtyNeeded}`,
      });
    }

    await client.query(
      `UPDATE products
       SET quantity = quantity - $1, updated_at = CURRENT_TIMESTAMP
       WHERE sku = $2`,
      [qtyNeeded, product.sku]
    );

    const orderRes = await client.query(
      `INSERT INTO orders (order_code, customer_name, sku, units, order_date, dispatch_date, delivery_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        order_code.trim().toUpperCase(),
        customer_name.trim(),
        product.sku,
        qtyNeeded,
        order_date,
        dispatch_date || null,
        delivery_date || null,
        status,
      ]
    );

    await client.query('COMMIT');
    res.status(201).json(orderRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('POST /api/orders error:', err);
    res.status(500).json({ error: 'Failed to create order' });
  } finally {
    client.release();
  }
});

app.patch('/api/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await pool.query(
      `UPDATE orders SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (updated.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(updated.rows[0]);
  } catch (err) {
    console.error('PATCH /api/orders/:id/status error:', err);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`WarehouseX API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });


  