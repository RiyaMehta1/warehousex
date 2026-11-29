import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

const API = import.meta.env.VITE_API_URL;

export default function Overview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const res = await axios.get(`${API}/dashboard`);
        setData(res.data);
      } catch (err) {
        setError('Could not load dashboard data. Check if backend is running.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading warehouse overview...</p>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
        {error}
      </div>
    );
  }

  const { kpis, capacity, movement7Days, lowStockAlerts } = data;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Good morning, Warehouse Manager!
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Here&apos;s what&apos;s happening in your warehouse today.
        </p>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Products"
          value={kpis.totalProducts}
          subtext="Active SKUs tracked"
        />
        <StatCard
          label="Available Stock"
          value={kpis.availableStock.toLocaleString()}
          subtext="Total units in warehouse"
        />
        <StatCard
          label="Incoming Shipments"
          value={kpis.incomingShipments}
          subtext="Awaiting arrival or receipt"
        />
        <StatCard
          label="Low Stock Alerts"
          value={kpis.lowStockAlertsCount}
          subtext="Requires restock attention"
        />
      </div>

      {/* Middle Row: 7-Day Chart + Warehouse Capacity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Stock Movement Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Inventory Overview
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Stock movement across the last 7 days (inbound vs. outbound)
          </p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={movement7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="inbound" name="Inbound" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outbound" name="Outbound" fill="#93c5fd" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Warehouse Capacity Progress */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Warehouse Capacity
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Current storage utilization
            </p>

            <div className="mt-6">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bold text-slate-900">
                  {capacity.occupiedPercent}%
                </span>
                <span className="text-xs font-medium text-blue-600">
                  Occupied
                </span>
              </div>

              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mt-3">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${capacity.occupiedPercent}%` }}
                />
              </div>

              <p className="text-xs text-slate-500 mt-2">
                {capacity.availablePercent}% Available ({capacity.availableStock} /{' '}
                {capacity.maxWarehouseCapacity} units)
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-400">
            Updates automatically as shipments arrive or orders dispatch.
          </div>
        </div>
      </div>

      {/* Bottom Row: Low Stock Alerts Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-900">
          Low Stock Alerts
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Products at or below reorder threshold
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Product Name</th>
                <th className="py-2.5 px-4">SKU</th>
                <th className="py-2.5 px-4">Available Stock</th>
                <th className="py-2.5 pl-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {lowStockAlerts.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-4 text-center text-slate-400">
                    No low stock alerts right now.
                  </td>
                </tr>
              ) : (
                lowStockAlerts.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {item.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{item.sku}</td>
                    <td className="py-3 px-4 text-slate-700">{item.quantity}</td>
                    <td className="py-3 pl-4">
                      <StatusBadge status={item.stockStatus} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}