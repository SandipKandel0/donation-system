import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { EmptyState, PageLoader, StatusBadge } from '../components/ui.jsx';

export default function IncomingRequests() {
  const [requests, setRequests] = useState(null);

  async function load() {
    const { data } = await api.get('/requests/incoming');
    setRequests(data);
  }

  useEffect(() => { load(); }, []);

  async function setStatus(id, status) {
    await api.put(`/requests/${id}`, { status });
    load();
  }

  if (requests === null) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="page-title mb-5">Incoming Requests</h1>
      {requests.length === 0 ? (
        <EmptyState icon="📥" title="No incoming requests" hint="Requests for your posted items will show up here." />
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r._id} className="card p-4">
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900">{r.item?.title}</h3>
                  <p className="text-sm text-gray-600 mt-0.5">
                    From <span className="font-medium">{r.receiver?.name}</span> ({r.receiver?.email})
                    {r.receiver?.phone && ` · ${r.receiver.phone}`}
                  </p>
                  {r.message && <p className="text-sm text-gray-500 mt-1 italic">"{r.message}"</p>}
                </div>
                <StatusBadge status={r.status} />
              </div>
              {r.status === 'pending' && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setStatus(r._id, 'approved')} className="btn-primary !py-1.5 !text-xs">Approve</button>
                  <button onClick={() => setStatus(r._id, 'rejected')} className="btn-danger !py-1.5 !text-xs">Reject</button>
                </div>
              )}
              {r.status === 'approved' && (
                <button onClick={() => setStatus(r._id, 'completed')} className="btn-secondary !py-1.5 !text-xs mt-3">
                  ✓ Mark as Handed Over
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
