import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ClipboardList,
  FileSpreadsheet,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  RotateCcw,
  Settings,
  Store,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/common/BrandLogo';

export const AdminLayout: React.FC = () => {
  const { isAdminSignedIn, setIsAdminSignedIn, resetDemoData } = useStore();
  const { user, isAdmin, isConfigured, isLoading, signIn, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasAccess = isConfigured ? isAdmin : isAdminSignedIn;

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);
    try {
      const profile = await signIn(email, password);
      if (!profile || profile.role !== 'admin') {
        await signOut();
        setAuthError('This account does not have admin access.');
        return;
      }
      setIsAdminSignedIn(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (isConfigured) {
      await signOut();
    }
    setIsAdminSignedIn(false);
  };

  if (isLoading) {
    return (
      <div className="section-block">
        <div className="container" style={{ maxWidth: '480px', textAlign: 'center' }}>
          <p style={{ color: 'var(--on-surface-variant)' }}>Checking admin session...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="section-block">
        <div className="container" style={{ maxWidth: '480px' }}>
          <div className="paper-panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <BrandLogo />
            </div>
            <h1 style={{ fontSize: '1.5rem', marginTop: '0.5rem', marginBottom: '0.4rem' }}>
              Staff Admin Login
            </h1>

            {isConfigured ? (
              <form
                onSubmit={handleSupabaseLogin}
                style={{ textAlign: 'left', marginTop: '1.25rem' }}
              >
                <div className="field-group">
                  <label htmlFor="admin-email" className="field-label">
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    className="field-input"
                    placeholder="owner@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="admin-password" className="field-label">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    className="field-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                {authError && (
                  <p className="field-error" style={{ marginBottom: '0.85rem' }}>
                    {authError}
                  </p>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                    <Lock size={17} aria-hidden="true" />
                    {isSubmitting ? 'Signing in...' : 'Sign In as Admin'}
                  </button>
                  <Link to="/" className="btn btn-secondary">
                    Back to Customer Storefront
                  </Link>
                </div>
              </form>
            ) : (
              <>
                <p
                  style={{
                    fontSize: '0.9rem',
                    color: 'var(--on-surface-variant)',
                    marginBottom: '1.25rem',
                  }}
                >
                  Supabase keys are not added yet. Paste your{' '}
                  <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> into{' '}
                  <code>frontend/.env.local</code> to enable real admin login.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setIsAdminSignedIn(true)}
                  >
                    <Lock size={17} aria-hidden="true" />
                    Enter Admin Preview Mode
                  </button>
                  <Link to="/" className="btn btn-secondary">
                    Back to Customer Storefront
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/import', label: 'Excel / CSV Import', icon: FileSpreadsheet },
    { to: '/admin/products', label: 'Products & Local', icon: Package },
    { to: '/admin/orders', label: 'Orders & UPI', icon: ClipboardList },
    { to: '/admin/settings', label: 'Settings & Offers', icon: Settings },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      <header
        style={{
          background: 'var(--warm-ivory)',
          borderBottom: '1.5px solid var(--cocoa-line-strong)',
          padding: '0.85rem 0',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <BrandLogo />
            <div>
              <div style={{ fontSize: '0.76rem', color: 'var(--on-surface-variant)' }}>
                {isConfigured
                  ? `Staff Admin · Signed in as ${user?.email ?? 'Admin'}`
                  : 'Staff Admin · Preview Mode (Add Supabase keys in .env.local)'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Link to="/" className="btn btn-secondary btn-sm">
              <Store size={15} aria-hidden="true" />
              View Storefront
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetDemoData}>
              <RotateCcw size={15} aria-hidden="true" />
              Reset Sample Data
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}>
              <LogOut size={15} aria-hidden="true" />
              {isConfigured ? 'Sign Out' : 'Exit Preview'}
            </button>
          </div>
        </div>

        <nav
          className="container"
          aria-label="Admin sections"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.45rem',
            marginTop: '0.85rem',
            paddingTop: '0.75rem',
            borderTop: '1px dashed var(--cocoa-line)',
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                style={({ isActive }) => ({
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.9rem',
                  borderRadius: 'var(--radius-pill)',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  border: '1.5px solid',
                  borderColor: isActive ? 'var(--primary)' : 'var(--outline-variant)',
                  background: isActive ? 'var(--primary)' : 'var(--surface-lowest)',
                  color: isActive ? 'var(--on-primary)' : 'var(--on-surface)',
                })}
              >
                <Icon size={15} aria-hidden="true" />
                {tab.label}
              </NavLink>
            );
          })}
        </nav>
      </header>

      <main className="container" style={{ paddingTop: '1.75rem', paddingBottom: '3rem' }}>
        <Outlet />
      </main>
    </div>
  );
};
