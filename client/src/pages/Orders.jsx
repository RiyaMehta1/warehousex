import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Plus, Search, X } from 'lucide-react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

const API = import.meta.env.VITE_API_URL;

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({
    pendingOrders: 0,
    beingPacked: 0,
    dispatchedToday: 0,
    delayedOrders: 0,
  });

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', message: '' });

  // Modal for "+ Create Order"
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    order_code: '',
    customer_name: '',
    sku: 'WH-205',
    units: '',
    order_date: '2026-11-29',
    dispatch_date: '2026-11-30',
    delivery_date: '2026-12-02',
    status: 'Pending',
  });
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/orders`, {
        params: { search, status },
      });
      setOrders(res.data.orders);
      setCounts(res.data.counts);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  async function handleCreateOrder(e) {
    e.preventDefault();
    setModalError('');
    setBanner({ type: '', message: '' });
    setSubmitting(true);

    try {
      await axios.post(`${API}/orders`, {
        ...form,
        units: Number(form.units),
      });
      setShowModal(false);
      setForm({
        order_code: '',
        customer_name: '',
        sku: 'WH-205',
        units: '',
        order_date: '2026-11-29',
        dispatch_date: '2026-11-30',
        delivery_date: '2026-12-02',
        status: 'Pending',
      });
      setBanner({
        type: 'success',
        message: 'Order created and stock deducted from inventory.',
      });
      await fetchOrders();
    } catch (err) {
      setModalError(err.response?.data?.error || 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    try {
      await axios.patch(`${API}/orders/${id}/status`, { status: newStatus });
      await fetchOrders();
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Outgoing Orders
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage pending orders, packing operations, and outgoing deliveries.
        </p>
      </div>

      {banner.message && (
        <div
          className={`p-3 rounded-lg border text-sm ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {banner.message}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Pending Orders" value={counts.pendingOrders} />
        <StatCard label="Being Packed" value={counts.beingPacked} />
        <StatCard label="Dispatched Today" value={counts.dispatchedToday} />
        <StatCard label="Delayed Orders" value={counts.delayedOrders} />
      </div>

      {/* Filter Toolbar + "+ Create Order" */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID, customer, or SKU..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Being Packed">Being Packed</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Delivered">Delivered</option>
            <option value="Delayed">Delayed</option>
          </select>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Order</span>
        </button>
      </div>

      {/* Order Management Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-900">
          Order Management
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Track customer orders, packing progress, and dispatch details
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Order ID</th>
                <th className="py-2.5 px-4">Customer</th>
                <th className="py-2.5 px-4">SKU</th>
                <th className="py-2.5 px-4">Units</th>
                <th className="py-2.5 px-4">Order Date</th>
                <th className="py-2.5 px-4">Dispatch Date</th>
                <th className="py-2.5 px-4">Delivery</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 pl-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-6 text-center text-slate-400">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-6 text-center text-slate-400">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {o.order_code}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {o.customer_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{o.sku}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {o.units}
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs">
                      {new Date(o.order_date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs">
                      {o.dispatch_date
                        ? new Date(o.dispatch_date).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs">
                      {o.delivery_date
                        ? new Date(o.delivery_date).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          handleStatusChange(o.id, e.target.value)
                        }
                        className="px-2 py-1 text-xs border border-slate-200 rounded-md bg-white text-slate-700"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Being Packed">Being Packed</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Delayed">Delayed</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Order Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Create Outgoing Order
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateOrder} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Order ID
                  </label>
                  <input
                    required
                    type="text"
                    value={form.order_code}
                    onChange={(e) =>
                      setForm({ ...form, order_code: e.target.value })
                    }
                    placeholder="ORD-2004"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Product SKU
                  </label>
                  <input
                    required
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="WH-205"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Customer Name
                </label>
                <input
                  required
                  type="text"
                  value={form.customer_name}
                  onChange={(e) =>
                    setForm({ ...form, customer_name: e.target.value })
                  }
                  placeholder="Neha Kapoor"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Units Ordered
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.units}
                    onChange={(e) => setForm({ ...form, units: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Order Date
                  </label>
                  <input
                    required
                    type="date"
                    value={form.order_date}
                    onChange={(e) =>
                      setForm({ ...form, order_date: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Creating...' : 'Create Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}