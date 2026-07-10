import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { PageLoader, StatusBadge } from '../components/ui.jsx';

const ROLE_STYLES = {
  admin: 'bg-purple-100 text-purple-700',
  donor: 'bg-emerald-100 text-emerald-700',
  receiver: 'bg-blue-100 text-blue-700',
};

const STAT_CARDS = [
  { key: 'users', label: 'Users', icon: '👥' },
  { key: 'items', label: 'Items', icon: '📦' },
  { key: 'requests', label: 'Requests', icon: '📨' },
];

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);

  async function load() {
    const [s, u, i] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/items'),
    ]);
    setStats(s.data);
    setUsers(u.data);
    setItems(i.data);
  }

  useEffect(() => { load(); }, []);

  async function removeUser(id) {
    if (!confirm('Delete this user?')) return;
    await api.delete(`/admin/users/${id}`);
    load();
  }

  async function removeItem(id) {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/items/${id}`);
    load();
  }

  if (!stats) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="page-title mb-5">Admin Dashboard</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {STAT_CARDS.map(({ key, label, icon }) => (
          <div key={key} className="card p-5 text-center">
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-3xl font-extrabold text-emerald-700">{stats[key]}</div>
            <div className="text-sm text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      <h2 className="font-semibold text-gray-900 mb-2">Users</h2>
      <div className="card overflow-hidden mb-8">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Email</th>
              <th className="p-3 font-medium">Role</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-gray-100 hover:bg-gray-50/60 transition-colors">
                <td className="p-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-semibold shrink-0">
                      {u.name?.[0]?.toUpperCase()}
                    </span>
                    <span className="font-medium text-gray-900">{u.name}</span>
                  </div>
                </td>
                <td className="p-3 text-gray-600">{u.email}</td>
                <td className="p-3">
                  <span className={`badge capitalize ${ROLE_STYLES[u.role] || 'bg-gray-100 text-gray-600'}`}>{u.role}</span>
                </td>
                <td className="p-3 text-right">
                  {u.role !== 'admin' && (
                    <button onClick={() => removeUser(u._id)} className="text-red-600 hover:text-red-700 font-medium text-xs">
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="font-semibold text-gray-900 mb-2">Items</h2>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="p-3 font-medium">Title</th>
              <th className="p-3 font-medium">Donor</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it._id} className="border-t border-gray-100 hover:bg-gray-50/60 transition-colors">
                <td className="p-3">
                  <span className="font-medium text-gray-900">{it.title}</span>
                  <span className="text-gray-400 capitalize"> · {it.category}</span>
                </td>
                <td className="p-3 text-gray-600">{it.donor?.name}</td>
                <td className="p-3"><StatusBadge status={it.status} /></td>
                <td className="p-3 text-right">
                  <button onClick={() => removeItem(it._id)} className="text-red-600 hover:text-red-700 font-medium text-xs">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={4} className="p-4 text-center text-gray-400">No items posted yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
