import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole]       = useState('CUSTOMER');
  const [error, setError]     = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { register } = useAuth();
  const navigate     = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(name, email, password, role);
      setSuccess(true);
      // Redirect to login after a brief moment so the user sees the success message
      setTimeout(() => navigate('/login'), 1800);
    } catch (error) {
      console.error(error);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md bg-surface-container rounded-3xl p-8 shadow-sm">
        <h1 className="text-3xl font-headline-md text-primary text-center mb-2">Create Account</h1>
        <p className="text-center text-on-surface-variant font-label-sm mb-6">Join Veloura as...</p>

        {/* Success state */}
        {success ? (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-emerald-600 text-[32px]">check_circle</span>
            </div>
            <p className="font-headline-md text-on-surface font-semibold text-center">Account created!</p>
            <p className="text-[14px] text-on-surface-variant text-center">
              Redirecting you to login…
            </p>
            <Link
              to="/login"
              className="text-primary text-[13px] font-semibold hover:underline"
            >
              Go to Login now
            </Link>
          </div>
        ) : (
          <>
            {/* Role selector */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                id="role-customer"
                onClick={() => setRole('CUSTOMER')}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 ${
                  role === 'CUSTOMER'
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-outline text-on-surface-variant hover:border-primary/40'
                }`}
              >
                <span className="material-symbols-outlined text-3xl">person</span>
                <span className="font-label-md">Customer</span>
                <span className="text-xs text-center opacity-70">Book salons &amp; services</span>
              </button>
              <button
                type="button"
                id="role-salon-owner"
                onClick={() => setRole('SALON_OWNER')}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 ${
                  role === 'SALON_OWNER'
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-outline text-on-surface-variant hover:border-primary/40'
                }`}
              >
                <span className="material-symbols-outlined text-3xl">storefront</span>
                <span className="font-label-md">Salon Owner</span>
                <span className="text-xs text-center opacity-70">Manage your salon</span>
              </button>
            </div>

            {error && (
              <div className="bg-error/10 text-error p-3 rounded-lg text-center mb-4 text-[13px]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-on-surface-variant mb-1 font-label-md">Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 bg-surface border border-outline rounded-xl focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-on-surface-variant mb-1 font-label-md">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-3 bg-surface border border-outline rounded-xl focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-on-surface-variant mb-1 font-label-md">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-3 bg-surface border border-outline rounded-xl focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-on-primary py-3 rounded-xl font-label-lg hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {loading
                  ? 'Creating account…'
                  : `Register as ${role === 'SALON_OWNER' ? 'Salon Owner' : 'Customer'}`}
              </button>
            </form>

            <p className="mt-6 text-center text-on-surface-variant">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline">
                Login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
