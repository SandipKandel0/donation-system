export function Spinner({ className = '' }) {
  return (
    <svg
      className={`animate-spin text-emerald-600 ${className}`}
      width="28" height="28" viewBox="0 0 24 24" fill="none"
    >
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-gray-400">
      <Spinner />
      <p className="text-sm">Loading...</p>
    </div>
  );
}

export function EmptyState({ icon = '📭', title, hint }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 px-6 text-center border border-dashed border-gray-200 rounded-xl bg-white/50">
      <span className="text-4xl mb-1">{icon}</span>
      <p className="font-medium text-gray-700">{title}</p>
      {hint && <p className="text-sm text-gray-400">{hint}</p>}
    </div>
  );
}

const STATUS_STYLES = {
  available: 'bg-emerald-100 text-emerald-700',
  reserved: 'bg-amber-100 text-amber-700',
  donated: 'bg-gray-200 text-gray-600',
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  rejected: 'bg-red-100 text-red-700',
  completed: 'bg-emerald-100 text-emerald-700',
};

export function StatusBadge({ status }) {
  return (
    <span className={`badge capitalize ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}
