import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success(data.message);
      if (data.data?.resetUrl) console.log('Reset URL:', data.data.resetUrl);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="card w-full max-w-md">
        <h1 className="text-xl font-bold">Forgot Password</h1>
        <p className="mt-1 text-sm text-slate-500">Enter your email to receive a reset link</p>
        {sent ? (
          <div className="mt-4 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            If an account exists, a reset link has been sent to your email.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>{loading ? 'Sending...' : 'Send Reset Link'}</button>
          </form>
        )}
        <Link to="/login" className="mt-4 block text-center text-sm text-primary hover:underline">Back to login</Link>
      </div>
    </div>
  );
}
