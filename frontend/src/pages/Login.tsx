import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { getErrorMessage } from '../services/api';
import { login } from '../services/auth.service';
import { useAuth } from '../routes/AuthContext';

export function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('admin@companya.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user = await login(email, password);
      setUser(user);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 animate-float rounded-full bg-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-6 h-80 w-80 animate-float rounded-full bg-fuchsia-400/15 blur-3xl [animation-delay:-3s]" />
      <div className="card animate-fade-up relative w-full max-w-[440px] overflow-hidden rounded-3xl border-line bg-white p-8 shadow-card-hover sm:p-10">
        <span className="absolute inset-x-0 top-0 h-1.5 bg-accent-gradient" />
        <div className="flex items-center justify-between">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-gradient text-white shadow-glow">
            <ShieldCheck size={21} strokeWidth={1.9} />
          </span>
          <span className="pill border border-accent/15 bg-accent-soft text-accent-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-mint" />
            Zero-knowledge
          </span>
        </div>
        <p className="mt-7 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-accent-dark/70">LedgerGuard</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Welcome back</h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-500">
          Sign in to your tenant workspace. Identity comes from the verified JWT, never from a query parameter.
        </p>
        <form className="mt-8 grid gap-5" onSubmit={onSubmit}>
          <label className="grid gap-2 text-xs font-medium text-neutral-600">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              required
            />
          </label>
          <label className="grid gap-2 text-xs font-medium text-neutral-600">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
              required
            />
          </label>
          {error ? <ErrorMessage message={error} /> : null}
          <button type="submit" disabled={busy} className="btn-primary mt-1 flex items-center justify-center gap-2">
            {busy ? 'Signing in…' : 'Continue'}
            {busy ? null : <ArrowRight size={16} />}
          </button>
        </form>
        <div className="mt-8 border-t border-line pt-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">Demo access</p>
          <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
            admin@companya.com / admin@companyb.com · password123
          </p>
        </div>
      </div>
    </div>
  );
}
