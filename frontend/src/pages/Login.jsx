import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, verifyLoginOtp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpRequired, setOtpRequired] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.otpRequired) {
        setOtpRequired(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verifyLoginOtp(email, otp);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  }

  if (otpRequired) {
    return (
      <div className="min-h-[calc(100vh-56px)] bg-gradient-to-b from-emerald-50 to-gray-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="text-center mb-6">
            <span className="text-3xl">📧</span>
            <h1 className="text-2xl font-bold text-gray-900 mt-2">Check your email</h1>
            <p className="text-sm text-gray-500 mt-1">Enter the 6-digit code we sent to {email}.</p>
          </div>
          <form onSubmit={handleVerifyOtp} className="card p-6 sm:p-8">
            {error && (
              <p className="bg-red-50 border border-red-100 text-red-700 text-sm p-3 rounded-lg mb-4">
                {error}
              </p>
            )}
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Verification code</label>
            <input
              className="input mb-5"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Verifying…' : 'Verify & log in'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-gradient-to-b from-emerald-50 to-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="text-center mb-6">
          <span className="text-3xl">♻️</span>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">Welcome back</h1>
          <p className="text-sm text-gray-500 mt-1">Log in to give or find a second-hand item.</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8">
          {error && (
            <p className="bg-red-50 border border-red-100 text-red-700 text-sm p-3 rounded-lg mb-4">
              {error}
            </p>
          )}

          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
          <input
            className="input mb-4"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <Link to="/forgot-password" className="text-xs text-emerald-700 font-medium hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            className="input mb-5"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Logging in…' : 'Login'}
          </button>

          <p className="text-sm mt-4 text-center text-gray-600">
            No account? <Link to="/register" className="text-emerald-700 font-medium hover:underline">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
