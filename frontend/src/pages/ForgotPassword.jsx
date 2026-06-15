import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client.js';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('request'); // 'request' | 'reset'
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRequestCode(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setInfo(data.message);
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send reset code');
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, code, password });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-gradient-to-b from-emerald-50 to-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="text-center mb-6">
          <span className="text-3xl">🔒</span>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">Reset your password</h1>
          <p className="text-sm text-gray-500 mt-1">
            {step === 'request'
              ? "We'll email you a 6-digit code to reset your password."
              : `Enter the code sent to ${email} and choose a new password.`}
          </p>
        </div>

        {step === 'request' ? (
          <form onSubmit={handleRequestCode} className="card p-6 sm:p-8">
            {error && (
              <p className="bg-red-50 border border-red-100 text-red-700 text-sm p-3 rounded-lg mb-4">
                {error}
              </p>
            )}

            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              className="input mb-5"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending code…' : 'Send reset code'}
            </button>

            <p className="text-sm mt-4 text-center text-gray-600">
              Remembered it? <Link to="/login" className="text-emerald-700 font-medium hover:underline">Back to login</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="card p-6 sm:p-8">
            {info && (
              <p className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm p-3 rounded-lg mb-4">
                {info}
              </p>
            )}
            {error && (
              <p className="bg-red-50 border border-red-100 text-red-700 text-sm p-3 rounded-lg mb-4">
                {error}
              </p>
            )}

            <label className="block text-sm font-medium text-gray-700 mb-1.5">Reset code</label>
            <input
              className="input mb-4 tracking-widest"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              required
            />

            <label className="block text-sm font-medium text-gray-700 mb-1.5">New password</label>
            <input
              className="input mb-4"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm new password</label>
            <input
              className="input mb-5"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Resetting…' : 'Reset password'}
            </button>

            <p className="text-sm mt-4 text-center text-gray-600">
              Didn't get a code?{' '}
              <button
                type="button"
                onClick={() => setStep('request')}
                className="text-emerald-700 font-medium hover:underline"
              >
                Try again
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
