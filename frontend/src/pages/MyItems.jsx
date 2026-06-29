import { useEffect, useRef, useState } from 'react';
import api from '../api/client.js';
import { EmptyState, StatusBadge } from '../components/ui.jsx';

const CATEGORIES = ['furniture', 'clothing', 'electronics', 'books', 'toys', 'kitchen', 'other'];
const CONDITIONS = ['new', 'like-new', 'good', 'fair', 'poor'];

export default function MyItems() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', category: 'other', condition: 'good', location: '',
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [msg, setMsg] = useState('');
  const [posting, setPosting] = useState(false);
  const fileInputRef = useRef(null);

  function pickImage(file) {
    setImage(file);
    setImagePreview(file ? URL.createObjectURL(file) : null);
  }

  function clearImage() {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function load() {
    const { data } = await api.get('/items/mine');
    setItems(data);
  }

  useEffect(() => { load(); }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function createItem() {
    setMsg('');
    setPosting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append('image', image);
      await api.post('/items', fd);
      setForm({ title: '', description: '', category: 'other', condition: 'good', location: '' });
      clearImage();
      setMsg('Item posted!');
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to post');
    } finally {
      setPosting(false);
    }
  }

  async function remove(id) {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/items/${id}`);
    load();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="page-title mb-5">My Items</h1>

      <div className="card p-5 sm:p-6 mb-8">
        <h2 className="font-semibold text-gray-900 mb-4">Post a new item</h2>

        <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
        <input className="input mb-3" placeholder="Wooden bookshelf"
          value={form.title} onChange={(e) => update('title', e.target.value)} />

        <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
        <textarea className="input mb-3 min-h-[80px]" placeholder="Tell people about this item..."
          value={form.description} onChange={(e) => update('description', e.target.value)} />

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
            <select className="input" value={form.category}
              onChange={(e) => update('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Condition</label>
            <select className="input" value={form.condition}
              onChange={(e) => update('condition', e.target.value)}>
              {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
        <input className="input mb-3" placeholder="City, neighborhood..."
          value={form.location} onChange={(e) => update('location', e.target.value)} />

        <label className="block text-sm font-medium text-gray-700 mb-1.5">Photo</label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pickImage(e.target.files[0] || null)}
        />
        {imagePreview ? (
          <div className="relative w-full h-48 mb-4 rounded-lg overflow-hidden border border-gray-200 group">
            <img src={imagePreview} alt="Selected item" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={clearImage}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center text-sm hover:bg-black/80 transition-colors"
              aria-label="Remove photo"
            >
              ✕
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-2 right-2 bg-white/90 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-md hover:bg-white transition-colors"
            >
              Change
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mb-4 w-full h-32 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50/40 transition-colors"
          >
            <span className="text-2xl">📷</span>
            <span className="text-sm font-medium">Add a photo</span>
          </button>
        )}

        <button onClick={createItem} disabled={posting} className="btn-primary">
          {posting ? 'Posting…' : 'Post Item'}
        </button>
        {msg && (
          <p className={`text-sm mt-3 rounded-lg px-3 py-2 inline-block ${msg.includes('posted') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {msg}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState icon="🎁" title="You haven't posted any items yet" hint="Use the form above to list your first donation." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item._id} className="card p-4 flex justify-between items-center gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {item.imageUrl ? (
                  <img src={`http://localhost:5000${item.imageUrl}`} alt={item.title}
                    className="w-14 h-14 rounded-lg object-cover shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-gray-50 flex items-center justify-center text-xl shrink-0">📦</div>
                )}
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{item.title}</h3>
                  <p className="text-sm text-gray-500 capitalize flex items-center gap-1.5">
                    {item.category} · {item.condition} <StatusBadge status={item.status} />
                  </p>
                </div>
              </div>
              <button onClick={() => remove(item._id)} className="btn-danger shrink-0">Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
