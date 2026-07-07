import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { EmptyState, PageLoader, StatusBadge } from '../components/ui.jsx';

export default function MyRequests() {
  const [requests, setRequests] = useState(null);

  async function load() {
    const { data } = await api.get('/requests/mine');
    setRequests(data);
  }

  useEffect(() => { load(); }, []);

  if (requests === null) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="page-title mb-5">My Requests</h1>
      {requests.length === 0 ? (
        <EmptyState icon="📨" title="No requests yet" hint="Browse items and request the ones you need." />
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r._id} className="card p-4">
              <div className="flex justify-between items-start gap-3">
                <h3 className="font-semibold text-gray-900">
                  {r.item ? <Link to={`/items/${r.item._id}`} className="hover:text-emerald-700">{r.item.title}</Link> : 'Item removed'}
                </h3>
                <StatusBadge status={r.status} />
              </div>
              {r.message && <p className="text-sm text-gray-600 mt-1.5 italic">"{r.message}"</p>}
              {r.item?.donor && (
                <p className="text-xs text-gray-400 mt-2">Donor: {r.item.donor.name}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
