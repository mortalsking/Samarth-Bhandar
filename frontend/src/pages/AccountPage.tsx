import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatRupees } from '../utils/money';

interface CustomerOrderRow {
  id: string;
  order_ref: string;
  total_paise: number;
  order_status: string;
  payment_method: string;
  payment_status: string;
  created_at: string;
}

export const AccountPage: React.FC = () => {
  const { user, isLoading, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<CustomerOrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!user || !supabase) return;
    setOrdersLoading(true);
    supabase
      .from('orders')
      .select('id, order_ref, total_paise, order_status, payment_method, payment_status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders((data as CustomerOrderRow[]) ?? []);
      })
      .finally(() => setOrdersLoading(false));
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (isLoading) {
    return (
      <section className="section-block">
        <div className="container" style={{ maxWidth: '720px', textAlign: 'center' }}>
          <p style={{ color: 'var(--on-surface-variant)' }}>Loading account...</p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="section-block">
        <div className="container" style={{ maxWidth: '520px', textAlign: 'center' }}>
          <div className="paper-panel" style={{ padding: '2.5rem' }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Sign In Required</h1>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: '1.25rem' }}>
              Sign in to view your profile and past grocery orders.
            </p>
            <Link to="/login" className="btn btn-primary">
              Sign In / Create Account
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-block">
      <div className="container" style={{ maxWidth: '820px', display: 'grid', gap: '1.5rem' }}>
        <div
          className="paper-panel"
          style={{
            padding: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '9999px',
                background: 'var(--tint-mint)',
                color: 'var(--primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {isAdmin ? <Shield size={22} /> : <User size={22} />}
            </div>
            <div>
              <h1 style={{ fontSize: '1.35rem', margin: 0 }}>
                {user.fullName || 'Samarth Bhandar Member'}
              </h1>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--on-surface-variant)' }}>
                {user.email}
                {user.phone ? ` · ${user.phone}` : ''}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {isAdmin && (
              <Link to="/admin" className="btn btn-olive btn-sm">
                <Shield size={14} aria-hidden="true" />
                Admin Dashboard
              </Link>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleSignOut}>
              <LogOut size={14} aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="paper-panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Package size={18} aria-hidden="true" />
            My Orders
          </h2>

          {ordersLoading ? (
            <p style={{ color: 'var(--on-surface-variant)', fontSize: '14px' }}>Loading orders...</p>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <p style={{ color: 'var(--on-surface-variant)', marginBottom: '1rem', fontSize: '14px' }}>
                You haven&apos;t placed any orders yet.
              </p>
              <Link to="/shop" className="btn btn-primary btn-sm">
                Browse Groceries
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {orders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    padding: '0.9rem 1rem',
                    borderRadius: 'var(--radius-default)',
                    border: '1px solid var(--outline-variant)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    fontSize: '13px',
                  }}
                >
                  <div>
                    <strong className="mono-text">{order.order_ref}</strong>
                    <div style={{ color: 'var(--on-surface-variant)', fontSize: '12px' }}>
                      {new Date(order.created_at).toLocaleString('en-IN')} · {order.payment_method}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="badge badge-leaf">{order.order_status}</span>
                    <strong className="tabular-nums" style={{ color: 'var(--primary)', fontSize: '15px' }}>
                      {formatRupees(order.total_paise)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
