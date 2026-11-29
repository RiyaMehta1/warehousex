# WarehouseX — Smart Warehouse Management System

**Live App:** [https://warehousex-three.vercel.app](https://warehousex-three.vercel.app)  
**Backend API:** [https://warehousex-api.onrender.com/api/health](https://warehousex-api.onrender.com/api/health)

WarehouseX is an enterprise warehouse management system that started as a **UI/UX design project** (with desktop screens designed in Figma for logistics and warehouse operations) and was built into a **full-stack web application** using React, Tailwind CSS, Node.js, Express, and PostgreSQL.

It helps warehouse managers and operations teams monitor real-time inventory, incoming supplier shipments, outgoing customer orders, warehouse capacity utilization, and stock analytics.

---

## Project Origin & UI/UX-to-Full-Stack Journey

- **UI/UX Foundation:** Designed core desktop workflows in Figma—including **Dashboard (Overview)**, **Inventory Management**, **Incoming Shipments**, and **Outgoing Orders**—focused on enterprise clarity, scannable KPI cards, status badges, search/filter toolbars, and logistics operations.
- **Full-Stack Implementation:** Translated the Figma screens into an interactive web app backed by a relational PostgreSQL database and an Express REST API with transactional stock updates.
- **Cross-Platform / Mobile Vision:** Built primarily as a responsive desktop/web control center, with a **Flutter** mobile companion app envisioned for floor staff to scan barcodes/SKUs, confirm dock receipts, and update order packing status on the go.

---

## Key Features

- **Executive Overview Dashboard:** Live KPI cards (Total Products, Available Stock, Incoming Shipments, Low Stock Alerts), 7-day inbound vs. outbound stock movement bar chart, warehouse capacity utilization bar, and automated low-stock alerts.
- **Inventory Management:** Real-time product search by name or SKU, filtering by category and stock status (`In Stock`, `Low`, `Critical`, `Out of Stock`), modal product creation, and SKU deletion.
- **Incoming Shipments & Automated Stock Sync:** Track supplier deliveries (`Expected`, `In Transit`, `Received`, `Delayed`), record new shipments, and mark shipments as **Received** using atomic PostgreSQL transactions that automatically add units to product inventory.
- **Outgoing Orders & Stock Validation:** Create customer orders with stock availability checks (preventing overselling), automatic stock deduction upon order placement, and inline status updates (`Pending`, `Being Packed`, `Dispatched`, `Delivered`, `Delayed`).
- **Warehouse Analytics & Settings:** Stock distribution by product category, physical zone utilization chart, and facility configuration settings.

---

## Tech Stack

- **UI/UX Design:** Figma (Desktop logistics workflows & component layout)
- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Recharts, Lucide Icons, Axios
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (`pg` connection pooling & ACID transactions)
- **Planned Mobile Extension:** Flutter / Dart (floor-level receiving & order picking companion)
- **Deployment:** Vercel (Frontend), Render (Backend), Neon (Cloud PostgreSQL)

---

## Project Structure

```text
warehousex/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # SidebarLayout, StatCard, StatusBadge
│   │   ├── pages/           # Overview, Inventory, Shipments, Orders, Analytics, Settings
│   │   ├── App.jsx          # Client-side routing
│   │   └── main.jsx
│   ├── vercel.json          # SPA rewrite rules for Vercel
│   └── package.json
├── server/                  # Node.js + Express REST API
│   ├── db.js                # PostgreSQL connection & table initialization
│   ├── seed.js              # Initial warehouse dataset seeder
│   ├── server.js            # REST API routes & transactional stock logic
│   └── package.json
├── .gitignore
└── README.md
```
---

## Local Setup & Running Instructions

## Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database URL (local PostgreSQL or cloud hosted via Neon / Supabase)

## 1. Clone the Repository
- git clone [https://github.com/YOUR_USERNAME/warehousex.git](https://github.com/YOUR_USERNAME/warehousex.git)
- cd warehousex
## 2. Configure & Start the Backend (server)
- cd server
- npm install

**Create a .env file inside server/ with your PostgreSQL connection string:**
- PORT=5000
- DATABASE_URL=postgresql://username:password@host/database?sslmode=require

**Seed the database with starter products, shipments, and orders:**
- node seed.js

**Start the Express API server:**

- node server.js

**The API will run at http://localhost:5000.**

## 3. Configure & Start the Frontend (client)
**Open a second terminal window:**
- cd client
- npm install

**Create a .env file inside client/:**
- VITE_API_URL=http://localhost:5000/api

**Start the Vite development server:**
- npm run dev

## Open http://localhost:5173 in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | /api/health | Health check for backend service |
| GET | /api/dashboard | Fetch overview KPIs, capacity metrics, 7-day movement, and low-stock alerts |
| GET | /api/products | List products with optional search, category, and status query filters |
| POST | /api/products | Add a new SKU to warehouse inventory |
| DELETE | /api/products/:id | Remove a product from inventory |
| GET | /api/shipments | List incoming shipments and status KPI counts |
| POST | /api/shipments | Record a new incoming supplier shipment |
| PATCH | /api/shipments/:id/receive | Mark shipment as Received and atomically add units to product stock |
| GET | /api/orders | List outgoing customer orders with search and status filters |
| POST | /api/orders | Create an outgoing order after validating stock and deducting ordered units |
| PATCH | /api/orders/:id/status | Update fulfillment status of an existing order |