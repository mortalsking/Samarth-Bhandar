import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/common/BrandLogo';

type Mode = 'signin' | 'signup';

export const LoginPage: React.FC = () => {
  const { signIn, signUp, isConfigured, user, signOut } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>('signin');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return (
      <section className="section-block">
        <div className="container" style={{ maxWidth: '460px' }}>
          <div className="paper-panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <BrandLogo />
            </div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>Already Signed In</h1>
            <p style={{ color: 'var(--on-surface-variant)', fontSize: '14px' }}>
              Signed in as <strong>{user.email}</strong> ({user.role})
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '1.25rem' }}>
              <Link to={user.role === 'admin' ? '/admin' : '/account'} className="btn btn-primary">
                {user.role === 'admin' ? 'Go to Admin Dashboard' : 'Go to My Account'}
              </Link>
              <button type="button" className="btn btn-secondary" onClick={signOut}>
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setIsSubmitting(true);

    try {
      if (mode === 'signin') {
        const profile = await signIn(email, password);
        if (profile?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/account');
        }
      } else {
        await signUp({ email, password, fullName, phone });
        setNotice(
          'Account created! If email confirmation is enabled in Supabase, please verify your inbox before signing in.',
        );
        setMode('signin');
        setPassword('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section-block">
      <div className="container" style={{ maxWidth: '460px' }}>
        <div className="paper-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
            <BrandLogo />
          </div>

          <h1 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '0.25rem' }}>
            {mode === 'signin' ? 'Welcome Back' : 'Create Customer Account'}
          </h1>
          <p
            style={{
              fontSize: '13px',
              textAlign: 'center',
              color: 'var(--on-surface-variant)',
              marginBottom: '1.25rem',
            }}
          >
            {mode === 'signin'
              ? 'Sign in as a customer or store admin.'
              : 'Track your orders and save your delivery details.'}
          </p>

          {!isConfigured && (
            <div
              className="paper-panel-dashed"
              style={{
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                fontSize: '12px',
                color: 'var(--on-surface-variant)',
              }}
            >
              Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code>frontend/.env.local</code> to activate live sign-in.
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.5rem',
              marginBottom: '1.25rem',
            }}
          >
            <button
              type="button"
              className={`btn btn-sm ${mode === 'signin' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'signup' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <>
                <div className="field-group">
                  <label htmlFor="auth-fullname" className="field-label">
                    Full Name
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    className="field-input"
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="auth-phone" className="field-label">
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    className="field-input"
                    placeholder="e.g. 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="field-group">
              <label htmlFor="auth-email" className="field-label">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                className="field-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="auth-password" className="field-label">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                className="field-input"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="field-error" style={{ marginBottom: '0.85rem' }}>
                {error}
              </p>
            )}

            {notice && (
              <p
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--primary)',
                  marginBottom: '0.85rem',
                }}
              >
                {notice}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={isSubmitting || !isConfigured}
            >
              {mode === 'signin' ? (
                <>
                  <Lock size={16} aria-hidden="true" />
                  {isSubmitting ? 'Signing in...' : 'Sign In'}
                </>
              ) : (
                <>
                  <UserPlus size={16} aria-hidden="true" />
                  {isSubmitting ? 'Creating account...' : 'Create Account'}
                </>
              )}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1rem', marginBottom: 0, fontSize: '13px' }}>
            <Link to="/">Back to Storefront</Link>
          </p>
        </div>
      </div>
    </section>
  );
};
