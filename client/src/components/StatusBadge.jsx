export default function StatusBadge({ status }) {
  const styles = {
    'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Received: 'bg-emerald-50 text-emerald-700 border-emerald-200',

    Low: 'bg-amber-50 text-amber-700 border-amber-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    'Being Packed': 'bg-amber-50 text-amber-700 border-amber-200',
    Expected: 'bg-amber-50 text-amber-700 border-amber-200',

    'In Transit': 'bg-blue-50 text-blue-700 border-blue-200',
    Dispatched: 'bg-blue-50 text-blue-700 border-blue-200',

    Critical: 'bg-rose-50 text-rose-700 border-rose-200',
    'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
    Delayed: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const badgeClass =
    styles[status] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeClass}`}
    >
      {status}
    </span>
  );
}