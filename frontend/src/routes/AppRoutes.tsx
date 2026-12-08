import { BarChart3, LayoutDashboard, LogOut, Receipt, ShieldCheck, Wallet } from 'lucide-react';
import { useCallback, useEffect, type ReactNode } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useAuthExpiry } from '../hooks/useAuthExpiry';
import { Analytics } from '../pages/Analytics';
import { Billing } from '../pages/Billing';
import { Dashboard } from '../pages/Dashboard';
import { Ledger } from '../pages/Ledger';
import { Login } from '../pages/Login';
import { logout } from '../services/auth.service';
import { useAuth } from './AuthContext';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/billing', label: 'Billing', icon: Wallet },
  { to: '/ledger', label: 'Ledger', icon: Receipt },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

function Shell({ children }: { children: ReactNode }) {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const onExpired = useCallback(() => {
    setUser(null);
    navigate('/login');
  }, [navigate, setUser]);
  useAuthExpiry(Boolean(user), onExpired);

  async function onLogout() {
    await logout().catch(() => undefined);
    setUser(null);
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 z-20 flex flex-col border-b border-line bg-white/80 px-5 py-6 backdrop-blur-xl lg:h-screen lg:border-b-0 lg:border-r lg:px-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-gradient text-white shadow-glow">
            <ShieldCheck size={19} strokeWidth={1.9} />
          </span>
          <div>
            <p className="gradient-text font-mono text-[11px] font-semibold uppercase tracking-[0.24em]">LedgerGuard</p>
            <p className="mt-0.5 text-[11px] text-neutral-400">Billing engine</p>
          </div>
        </div>

        <div className="mt-7 rounded-xl border border-accent/15 bg-accent-soft/60 px-3.5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-mint shadow-[0_0_0_3px_rgba(16,185,129,0.15)]" />
            <p className="truncate text-sm font-medium text-ink">{user?.email}</p>
          </div>
          <p className="mt-1 truncate font-mono text-[11px] text-accent-dark/70">{user?.tenantId}</p>
        </div>

        <nav className="mt-6 grid gap-1.5">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `button group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-accent-gradient text-white shadow-glow'
                    : 'text-neutral-500 hover:bg-accent-soft hover:text-accent-dark'
                }`
              }
            >
              <item.icon size={17} strokeWidth={1.9} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => void onLogout()}
          className="button mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-neutral-500 hover:bg-rose/10 hover:text-rose"
        >
          <LogOut size={17} strokeWidth={1.8} />
          Log out
        </button>
      </aside>
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 lg:px-12 lg:py-10">{children}</main>
    </div>
  );
}

function Protected({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return <LoadingSpinner label="Checking session" />;
  if (!user) return <Navigate to="/login" replace />;
  return <Shell>{children}</Shell>;
}

export function AppRoutes() {
  const { setUser, setReady, user } = useAuth();
  const bootstrap = useAuthExpiry(true, () => {
    setUser(null);
    setReady(true);
  });

  useEffect(() => {
    if (bootstrap.data) setUser(bootstrap.data);
    if (!bootstrap.isLoading) setReady(true);
  }, [bootstrap.data, bootstrap.isLoading, setReady, setUser]);

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route
        path="/"
        element={
          <Protected>
            <Dashboard />
          </Protected>
        }
      />
      <Route
        path="/analytics"
        element={
          <Protected>
            <Analytics />
          </Protected>
        }
      />
      <Route
        path="/ledger"
        element={
          <Protected>
            <Ledger />
          </Protected>
        }
      />
      <Route
        path="/billing"
        element={
          <Protected>
            <Billing />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
