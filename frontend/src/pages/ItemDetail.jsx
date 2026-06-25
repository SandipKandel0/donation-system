import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PageLoader, StatusBadge } from '../components/ui.jsx';

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState('');
  const [sending, setSending] = useState(false);

  async function load() {
    const { data } = await api.get(`/items/${id}`);
    setItem(data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function requestItem() {
    setFeedback('');
    if (!user) return navigate('/login');
    setSending(true);
    try {
      await api.post('/requests', { itemId: id, message });
      setFeedback('Request sent! Check "My Requests".');
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Request failed');
    } finally {
      setSending(false);
    }
  }

  if (!item) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-flex items-center gap-1">
        ← Back
      </button>

      <div className="card overflow-hidden animate-fade-in-up md:flex">
        <div className="md:w-2/5 shrink-0">
          {item.imageUrl ? (
            <img src={`http://localhost:5000${item.imageUrl}`} alt={item.title}
              className="w-full h-64 md:h-full object-cover" />
          ) : (
            <div className="h-64 md:h-full bg-gray-50 flex items-center justify-center text-5xl">📦</div>
          )}
        </div>

        <div className="p-6 flex-1">
          <div className="flex justify-between items-start gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
            <StatusBadge status={item.status} />
          </div>
          <p className="text-gray-500 capitalize mt-1">{item.category} · {item.condition}</p>
          {item.location && <p className="text-sm text-gray-500 mt-1">📍 {item.location}</p>}
          <p className="mt-4 text-gray-700 leading-relaxed">{item.description}</p>

          <div className="mt-5 text-sm text-gray-600 border-t border-gray-100 pt-4 space-y-0.5">
            <p><span className="text-gray-400">Donor:</span> {item.donor?.name}</p>
            {item.donor?.phone && <p><span className="text-gray-400">Contact:</span> {item.donor.phone}</p>}
          </div>

          {user?.role === 'receiver' && item.status === 'available' && (
            <div className="mt-5 border-t border-gray-100 pt-4">
              <h3 className="font-semibold mb-2 text-gray-900">Request this item</h3>
              <textarea
                className="input mb-3 min-h-[80px]"
                placeholder="Message to donor (why you need it)..."
                value={message} onChange={(e) => setMessage(e.target.value)}
              />
              <button onClick={requestItem} disabled={sending} className="btn-primary">
                {sending ? 'Sending…' : 'Send Request'}
              </button>
            </div>
          )}
          {feedback && (
            <p className={`mt-3 text-sm rounded-lg px-3 py-2 ${feedback.includes('sent') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
              {feedback}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
