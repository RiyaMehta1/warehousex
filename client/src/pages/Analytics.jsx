import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import StatCard from '../components/StatCard';

const API = import.meta.env.VITE_API_URL;
const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#6366f1', '#ec4899'];

export default function Analytics() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const [prodRes, ordRes, shipRes] = await Promise.all([
          axios.get(`${API}/products`),
          axios.get(`${API}/orders`),
          axios.get(`${API}/shipments`),
        ]);
        setProducts(prodRes.data.products);
        setOrders(ordRes.data.orders);
        setShipments(shipRes.data.shipments);
      } catch (err) {
        console.error('Analytics load failed:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading warehouse analytics...</p>;
  }

  // Group stock units by Category
  const categoryMap = {};
  products.forEach((p) => {
    categoryMap[p.category] = (categoryMap[p.category] || 0) + Number(p.quantity);
  });
  const categoryData = Object.entries(categoryMap).map(([name, value]) => ({
    name,
    value,
  }));

  // Group stock units by Zone (e.g. Zone A, Zone B)
  const zoneMap = {};
  products.forEach((p) => {
    const zone = p.location.split('-')[0].trim();
    zoneMap[zone] = (zoneMap[zone] || 0) + Number(p.quantity);
  });
  const zoneData = Object.entries(zoneMap).map(([zone, units]) => ({
    zone,
    units,
  }));

  const totalUnits = products.reduce((sum, p) => sum + Number(p.quantity), 0);
  const fulfillmentRate =
    orders.length > 0
      ? Math.round(
          (orders.filter((o) => o.status === 'Delivered' || o.status === 'Dispatched')
            .length /
            orders.length) *
            100
        )
      : 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Warehouse Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">
          Live breakdown of stock distribution, zone load, and fulfillment performance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Units Stored" value={totalUnits.toLocaleString()} />
        <StatCard label="Active Categories" value={categoryData.length} />
        <StatCard label="Order Fulfillment Rate" value={`${fulfillmentRate}%`} />
        <StatCard label="Total Shipments Logged" value={shipments.length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution Pie Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Inventory by Category
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Share of total warehouse units per product category
          </p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {categoryData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Zone Utilization Bar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Stock Load by Warehouse Zone
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Units stored across physical warehouse zones
          </p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="zone" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="units" name="Units" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}