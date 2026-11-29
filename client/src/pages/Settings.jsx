import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function Settings() {
  const [warehouseName, setWarehouseName] = useState('WarehouseX Main Hub');
  const [maxCapacity, setMaxCapacity] = useState('1000');
  const [defaultReorder, setDefaultReorder] = useState('20');
  const [saved, setSaved] = useState(false);

  function handleSave(e) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Warehouse Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage facility configuration, alert thresholds, and system preferences.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <CheckCircle2 className="w-4 h-4" />
          <span>Warehouse configuration saved.</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Facility Name
          </label>
          <input
            type="text"
            value={warehouseName}
            onChange={(e) => setWarehouseName(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Max Storage Capacity (Units)
            </label>
            <input
              type="number"
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Low-Stock Reorder Level
            </label>
            <input
              type="number"
              value={defaultReorder}
              onChange={(e) => setDefaultReorder(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
          >
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}