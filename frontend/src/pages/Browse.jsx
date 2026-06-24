import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { EmptyState, StatusBadge } from '../components/ui.jsx';

const CATEGORIES = ['furniture', 'clothing', 'electronics', 'books', 'toys', 'kitchen', 'other'];
const CATEGORY_ICONS = {
  furniture: '🛋️', clothing: '👕', electronics: '🔌', books: '📚',
  toys: '🧸', kitchen: '🍳', other: '📦',
};

function SkeletonCard() {
  return (
    <div className="card overflow-hidden animate-pulse">
      <div className="h-40 bg-gray-100" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-gray-100 rounded w-2/3" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-3 bg-gray-100 rounded w-1/3" />
      </div>
    </div>
  );
}

export default function Browse() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (q) params.q = q;
    const { data } = await api.get('/items', { params });
    setItems(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  return (
    <div>
      <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Give items a second life</h1>
          <p className="text-emerald-50/90 mt-2 max-w-xl mx-auto">
            Browse donated items in your community, or list something you no longer need.
          </p>

          <div className="mt-6 max-w-2xl mx-auto flex gap-2">
            <input
              className="flex-1 rounded-lg px-4 py-2.5 text-sm text-gray-900 shadow-card border border-transparent focus:outline-none focus:ring-2 focus:ring-white/70"
              placeholder="Search by title..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
            />
            <button onClick={load} className="bg-emerald-900 hover:bg-emerald-950 transition-colors px-5 py-2.5 rounded-lg text-sm font-semibold shadow-card">
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-2 overflow-x-auto pb-1 mb-6 -mx-1 px-1">
          <button
            onClick={() => setCategory('')}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              category === '' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium border capitalize transition-colors ${
                category === c ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              }`}
            >
              {CATEGORY_ICONS[c]} {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : items.length === 0 ? (
          <EmptyState icon="🔍" title="No items found" hint="Try a different search or category." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => (
              <Link
                to={`/items/${item._id}`}
                key={item._id}
                className="card group overflow-hidden hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 animate-fade-in"
              >
                {item.imageUrl ? (
                  <div className="h-40 overflow-hidden">
                    <img
                      src={`http://localhost:5000${item.imageUrl}`}
                      alt={item.title}
                      className="h-40 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="h-40 bg-gray-50 flex items-center justify-center text-3xl">
                    {CATEGORY_ICONS[item.category] || '📦'}
                  </div>
                )}
                <div className="p-3.5">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-semibold text-gray-900 leading-snug">{item.title}</h3>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-sm text-gray-500 capitalize mt-1">{item.category} · {item.condition}</p>
                  <p className="text-xs text-gray-400 mt-1.5">by {item.donor?.name}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
