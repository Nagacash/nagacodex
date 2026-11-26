import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchSocialSession, loginSocial } from '../lib/socialApi';

export default function SocialLoginPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void fetchSocialSession().then((s) => {
      if (s.authenticated) navigate('/social/post', { replace: true });
    });
  }, [navigate]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await loginSocial(password);
      navigate('/social/post', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh bg-bg-dark text-text-main flex items-center justify-center px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-xl border border-white/10 bg-surface p-6 flex flex-col gap-4"
      >
        <div>
          <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-culture">Private</p>
          <h1 className="font-display text-2xl font-bold text-[#E8EDF5] mt-1">Social post</h1>
          <p className="text-sm text-text-muted mt-2">
            Operator login only. Platform tokens stay on the server; no LLM in this flow.
          </p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-white/15 bg-[#070D1A] px-3 py-2.5 text-[#E8EDF5] focus:border-culture outline-none"
            required
          />
        </label>
        {error && <p className="text-sm text-film">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-culture/90 hover:bg-culture text-[#070D1A] font-display font-bold py-2.5 uppercase tracking-wider text-sm disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
        <Link to="/" className="text-center text-xs text-text-muted hover:text-[#E8EDF5]">
          Back to site
        </Link>
      </form>
    </div>
  );
}
