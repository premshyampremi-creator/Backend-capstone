import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const destination = location.state?.from?.pathname || '/';

  const fillCustomerDemo = () => {
    setEmail('customer@demo.com');
    setPassword('Customer@123');
    setError('');
  };

  const fillAdminDemo = () => {
    setEmail('admin@demo.com');
    setPassword('Admin@123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${res.user?.name || 'Collector'}`);
      if (res.user?.role === 'admin' && destination === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(destination, { replace: true });
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col justify-center px-4 py-12 sm:px-6">
      <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
          Member Access
        </p>
        <h1 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)]">
          Sign in to Carnival
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Access your persistent bag, wishlist, saved addresses, and order ledger.
        </p>

        {/* Demo Account Quick-Fill */}
        <div className="mt-5 border border-[var(--border-strong)] bg-[var(--bg-paper)] p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            Demo Credentials Quick-Fill
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={fillCustomerDemo}
              className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={fillAdminDemo}
              className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--accent-gold)] px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
            >
              Admin Demo
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-5 border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-4 py-3 text-xs font-bold text-[var(--bg-paper)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink-primary)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="editorial-transition-colors w-full border border-[var(--border-strong)] bg-[var(--ink-primary)] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)] disabled:opacity-50"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--ink-secondary)]">
          New to Carnival?{' '}
          <Link
            to="/register"
            className="font-bold text-[var(--ink-primary)] underline decoration-[var(--accent-vermilion)] underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
