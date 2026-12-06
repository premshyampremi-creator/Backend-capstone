import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const RegisterPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!email.trim()) {
      setError('Valid email address is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      toast.success('Account created — welcome to Carnival');
      navigate('/');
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
          New Collector
        </p>
        <h1 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)]">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Register for live cart persistence, saved addresses, and instant checkout simulation.
        </p>

        {error && (
          <div className="mt-5 border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-4 py-3 text-xs font-bold text-[var(--bg-paper)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
            >
              Password (Min 6 Characters)
            </label>
            <input
              id="reg-password"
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
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--ink-secondary)]">
          Already registered?{' '}
          <Link
            to="/login"
            className="font-bold text-[var(--ink-primary)] underline decoration-[var(--accent-vermilion)] underline-offset-4"
          >
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
