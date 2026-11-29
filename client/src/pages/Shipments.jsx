import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Plus, CheckCircle2, X } from 'lucide-react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

const API = import.meta.env.VITE_API_URL;

export default function Shipments() {
  const [shipments, setShipments] = useState([]);
  const [counts, setCounts] = useState({
    expectedToday: 0,
    inTransit: 0,
    receivedToday: 0,
    delayed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // Modal for "+ Record Shipment"
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    shipment_code: '',
    supplier: '',
    sku: 'WH-101',
    units: '',
    expected_date: '2026-11-30',
    arrival_time: '11:00 AM',
    warehouse_zone: 'Zone A-01',
    status: 'Expected',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchShipments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/shipments`);
      setShipments(res.data.shipments);
      setCounts(res.data.counts);
    } catch (err) {
      console.error('Failed to fetch shipments:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  async function handleRecordShipment(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await axios.post(`${API}/shipments`, {
        ...form,
        units: Number(form.units),
      });
      setShowModal(false);
      setForm({
        shipment_code: '',
        supplier: '',
        sku: 'WH-101',
        units: '',
        expected_date: '2026-11-30',
        arrival_time: '11:00 AM',
        warehouse_zone: 'Zone A-01',
        status: 'Expected',
      });
      setFeedback('Shipment recorded successfully.');
      await fetchShipments();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record shipment');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMarkReceived(id) {
    setFeedback('');
    try {
      await axios.patch(`${API}/shipments/${id}/receive`);
      setFeedback('Shipment marked as Received — inventory stock has been updated.');
      await fetchShipments();
    } catch (err) {
      setFeedback(err.response?.data?.error || 'Could not mark shipment received');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Incoming Shipments
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Track expected deliveries and manage incoming warehouse stock.
        </p>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm">
          {feedback}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Expected Today" value={counts.expectedToday} />
        <StatCard label="In Transit" value={counts.inTransit} />
        <StatCard label="Received Today" value={counts.receivedToday} />
        <StatCard label="Delayed" value={counts.delayed} />
      </div>

      {/* Shipment Schedule Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Shipment Schedule
            </h2>
            <p className="text-xs text-slate-500">
              Monitor supplier deliveries and receiving operations
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Shipment</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Shipment ID</th>
                <th className="py-2.5 px-4">Supplier</th>
                <th className="py-2.5 px-4">SKU</th>
                <th className="py-2.5 px-4">Units</th>
                <th className="py-2.5 px-4">Expected Date</th>
                <th className="py-2.5 px-4">Arrival Time</th>
                <th className="py-2.5 px-4">Warehouse</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 pl-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-6 text-center text-slate-400">
                    Loading shipments...
                  </td>
                </tr>
              ) : shipments.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-6 text-center text-slate-400">
                    No shipments recorded yet.
                  </td>
                </tr>
              ) : (
                shipments.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {s.shipment_code}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{s.supplier}</td>
                    <td className="py-3 px-4 text-slate-600">{s.sku}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {s.units}
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs">
                      {new Date(s.expected_date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs">
                      {s.arrival_time}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {s.warehouse_zone}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="py-3 pl-4 text-right">
                      {s.status !== 'Received' ? (
                        <button
                          onClick={() => handleMarkReceived(s.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-medium cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Received</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Stocked</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Shipment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Record Incoming Shipment
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleRecordShipment} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Shipment ID
                  </label>
                  <input
                    required
                    type="text"
                    value={form.shipment_code}
                    onChange={(e) =>
                      setForm({ ...form, shipment_code: e.target.value })
                    }
                    placeholder="SH-1004"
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
                    placeholder="WH-101"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Supplier Name
                </label>
                <input
                  required
                  type="text"
                  value={form.supplier}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                  placeholder="Apex Logistics"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Units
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
                    Warehouse Zone
                  </label>
                  <input
                    required
                    type="text"
                    value={form.warehouse_zone}
                    onChange={(e) =>
                      setForm({ ...form, warehouse_zone: e.target.value })
                    }
                    placeholder="Zone A-01"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Expected Date
                  </label>
                  <input
                    required
                    type="date"
                    value={form.expected_date}
                    onChange={(e) =>
                      setForm({ ...form, expected_date: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Expected">Expected</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Delayed">Delayed</option>
                  </select>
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
                  {submitting ? 'Saving...' : 'Save Shipment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}