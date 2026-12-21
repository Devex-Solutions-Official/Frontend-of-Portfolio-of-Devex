import { createContext, useContext, useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button, Card, Input } from '../components/ui';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Eye, EyeOff } from 'lucide-react';
import { AdminSidebar } from './AdminSidebar';

const AdminContext = createContext(null);
export const useAdminSession = () => useContext(AdminContext);

function LoginForm({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Sign in failed.');
      onLogin(result.csrfToken);
    } catch (cause) {
      setError(cause.message || 'Unable to reach the server.');
    } finally { setBusy(false); }
  };
  return <main className="min-h-screen grid place-items-center bg-bg px-4 py-10">
    <Card className="w-full max-w-md space-y-5">
      <div><p className="eyebrow">PRIVATE ADMIN</p><h1 className="mt-2 text-2xl">Sign in</h1></div>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required />
        <div className="relative">
          <Input id="admin-password" label="Password" type={showPassword ? 'text' : 'password'}
            className="pr-12" value={password} onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password" required />
          <button type="button" onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="absolute right-2 top-[34px] inline-flex h-10 w-10 items-center justify-center rounded-button text-ink-muted hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
        {error && <p role="alert" className="text-sm text-ink">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? 'Signing in…' : 'Sign in'}</Button>
      </form>
      <Link to="/" className="text-sm text-accent underline">Return to portfolio</Link>
    </Card>
  </main>;
}

export function AdminShell() {
  useDocumentTitle('Private admin sign in', { path: '/fazi-admin', noindex: true });
  const [csrfToken, setCsrfToken] = useState('');
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    fetch('/api/admin/auth/session').then((response) => response.json())
      .then((result) => { if (result.authenticated) setCsrfToken(result.csrfToken); })
      .catch((error) => console.error('Unable to check admin session:', error))
      .finally(() => setChecking(false));
  }, []);
  const logout = async () => {
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST', headers: { 'X-CSRF-Token': csrfToken } });
    } catch (error) { console.error('Admin logout request failed:', error); }
    setCsrfToken(''); navigate('/');
  };
  if (checking) return <main className="min-h-screen grid place-items-center">Checking session…</main>;
  if (!csrfToken) return <LoginForm onLogin={setCsrfToken} />;
  const session = { csrfToken, logout };
  if (location.pathname === '/fazi-admin/preview') return <AdminContext.Provider value={session}><Outlet /></AdminContext.Provider>;
  return <AdminContext.Provider value={session}>
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <Link to="/fazi-admin" className="font-bold tracking-tight text-slate-950">DEVEX <span className="font-normal text-slate-500">/ Admin</span></Link>
        <div className="flex items-center gap-3">
          <Link to="/" className="hidden text-sm text-slate-600 hover:text-blue-700 sm:block">View portfolio</Link>
          <Button variant="secondary" onClick={logout}>Sign out</Button>
        </div>
      </header>
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1600px] flex-col md:flex-row">
        <AdminSidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-9 lg:px-12">
          <Outlet />
        </main>
      </div>
    </div>
  </AdminContext.Provider>;
}
