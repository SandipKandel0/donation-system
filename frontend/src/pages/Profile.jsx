import { useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const ROLE_STYLES = {
  admin: 'bg-purple-100 text-purple-700',
  donor: 'bg-emerald-100 text-emerald-700',
  receiver: 'bg-blue-100 text-blue-700',
};

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg('');
    setSaving(true);
    try {
      const { data } = await api.put('/auth/me', form);
      updateUser(data);
      setMsg('Profile updated!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  }

  const initial = user?.name?.[0]?.toUpperCase() || '?';

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="text-center mb-6">
        <span className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-semibold mx-auto">
          {initial}
        </span>
        <h1 className="page-title mt-3">{user?.name}</h1>
        <span className={`badge capitalize mt-1 ${ROLE_STYLES[user?.role] || 'bg-gray-100 text-gray-600'}`}>
          {user?.role}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 sm:p-8">
        {msg && (
          <p className={`text-sm p-3 rounded-lg mb-4 ${msg.includes('updated') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {msg}
          </p>
        )}

        <label className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
        <input className="input mb-4" placeholder="Jane Doe"
          value={form.name} onChange={(e) => update('name', e.target.value)} />

        <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
        <input className="input mb-4" placeholder="you@example.com" type="email"
          value={form.email} onChange={(e) => update('email', e.target.value)} />

        <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone number</label>
        <input className="input mb-4" placeholder="+1 555 123 4567"
          value={form.phone} onChange={(e) => update('phone', e.target.value)} />

        <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
        <input className="input mb-5" placeholder="City, State"
          value={form.address} onChange={(e) => update('address', e.target.value)} />

        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
