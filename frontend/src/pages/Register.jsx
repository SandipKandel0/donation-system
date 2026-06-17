import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'donor', address: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const captchaRef = useRef(null);
  const [captchaWidgetId, setCaptchaWidgetId] = useState(null);

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY) return; // dev fallback: backend skips verification without a configured secret
    function renderWidget() {
      if (window.grecaptcha && captchaRef.current && captchaWidgetId === null) {
        const id = window.grecaptcha.render(captchaRef.current, { sitekey: RECAPTCHA_SITE_KEY });
        setCaptchaWidgetId(id);
      }
    }
    if (window.grecaptcha) {
      renderWidget();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/api.js?render=explicit&onload=onRecaptchaLoad';
    script.async = true;
    script.defer = true;
    window.onRecaptchaLoad = renderWidget;
    document.body.appendChild(script);
  }, [captchaWidgetId]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const captchaToken = RECAPTCHA_SITE_KEY && window.grecaptcha
        ? window.grecaptcha.getResponse(captchaWidgetId)
        : undefined;
      await register({ ...form, captchaToken });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      if (RECAPTCHA_SITE_KEY && window.grecaptcha) window.grecaptcha.reset(captchaWidgetId);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-gradient-to-b from-emerald-50 to-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="text-center mb-6">
          <span className="text-3xl">♻️</span>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">Create an account</h1>
          <p className="text-sm text-gray-500 mt-1">Join DonateHub to give away or find items.</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8">
          {error && (
            <p className="bg-red-50 border border-red-100 text-red-700 text-sm p-3 rounded-lg mb-4">
              {error}
            </p>
          )}

          <label className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
          <input className="input mb-4"
            value={form.name} onChange={(e) => update('name', e.target.value)} />

          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
          <input className="input mb-4" type="email"
            value={form.email} onChange={(e) => update('email', e.target.value)} />

          <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
          <input className="input mb-4" type="password"
            value={form.password} onChange={(e) => update('password', e.target.value)} />

          <label className="block text-sm font-medium text-gray-700 mb-1.5">I want to...</label>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[
              { value: 'donor', label: 'Donate items', icon: '🎁' },
              { value: 'receiver', label: 'Receive items', icon: '🤝' },
            ].map((opt) => (
              <button
                type="button"
                key={opt.value}
                onClick={() => update('role', opt.value)}
                className={`rounded-lg border px-3 py-3 text-sm font-medium text-center transition-colors ${
                  form.role === opt.value
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <span className="block text-lg mb-0.5">{opt.icon}</span>
                {opt.label}
              </button>
            ))}
          </div>

          <label className="block text-sm font-medium text-gray-700 mb-1.5">Address <span className="text-gray-400 font-normal">(optional)</span></label>
          <input className="input mb-5"
            value={form.address} onChange={(e) => update('address', e.target.value)} />

          {RECAPTCHA_SITE_KEY && <div ref={captchaRef} className="mb-5" />}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account…' : 'Register'}
          </button>

          <p className="text-sm mt-4 text-center text-gray-600">
            Have an account? <Link to="/login" className="text-emerald-700 font-medium hover:underline">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
