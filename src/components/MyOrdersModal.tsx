import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Package, RefreshCw, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  cancelOwnOrder,
  fetchMyOrders,
  formatFirestoreDate,
  type OrderRecord,
  type OrderStatus,
} from '../lib/firestoreCatalog';
import { extractFriendlyErrorMessage } from '../lib/validation';

interface MyOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToSignIn: () => void;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  processing: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  fulfilled: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
};

export function MyOrdersModal({
  isOpen,
  onClose,
  onGoToSignIn,
}: MyOrdersModalProps) {
  const { user, authReady } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadOrders = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyOrders(user.uid);
      setOrders(data);
    } catch (err) {
      setError(extractFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    if (authReady && user) {
      void loadOrders();
    }
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, authReady, user?.uid]);

  if (!isOpen) return null;

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    setError('');
    try {
      await cancelOwnOrder(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
    } catch (err) {
      setError(extractFriendlyErrorMessage(err));
    } finally {
      setCancellingId(null);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="My Orders"
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] glass-modal rounded-2xl flex flex-col overflow-hidden border"
        style={{ borderColor: 'var(--divider)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="shrink-0 px-6 py-4 border-b flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--divider)' }}
        >
          <div>
            <h2
              className="font-display text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              My Orders
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Virtual USB toolkit requests linked to your account
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={loadOrders}
                className="p-2 rounded-lg cursor-pointer transition-colors hover:bg-blue-500/10"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Refresh orders"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg cursor-pointer transition-colors hover:bg-blue-500/10"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Close orders modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
          {!user ? (
            <div className="py-12 text-center space-y-4">
              <Package className="w-10 h-10 mx-auto opacity-40" style={{ color: 'var(--accent-secondary)' }} />
              <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                Sign in to view your orders
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToSignIn();
                }}
                className="btn-electric px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
              >
                Go to Sign In
              </button>
            </div>
          ) : error ? (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3">
              {error}
            </p>
          ) : loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-xl border animate-pulse"
                  style={{
                    backgroundColor: 'var(--code-bg)',
                    borderColor: 'var(--divider)',
                  }}
                />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Package className="w-10 h-10 mx-auto opacity-40" style={{ color: 'var(--accent-secondary)' }} />
              <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                No orders yet
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Orders placed from your Virtual USB bag will appear here.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--code-bg)',
                  borderColor: 'var(--glass-border)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p
                      className="font-mono-tech text-sm font-bold"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      {order.orderRef}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {formatFirestoreDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[11px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md border ${STATUS_STYLES[order.status]}`}
                    >
                      {order.status}
                    </span>
                    <span
                      className="font-mono-tech text-sm font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      ₹{order.subtotal}
                    </span>
                  </div>
                </div>

                <ul className="space-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {order.items.map((item, idx) => (
                    <li key={`${item.productId}-${item.variantId}-${idx}`} className="flex justify-between gap-2">
                      <span>
                        {item.qty}× {item.name} ({item.variantLabel})
                      </span>
                      <span className="font-mono-tech">₹{item.price * item.qty}</span>
                    </li>
                  ))}
                </ul>

                {order.adminNotes && (
                  <p
                    className="text-xs pt-2 border-t"
                    style={{ borderColor: 'var(--divider)', color: 'var(--text-secondary)' }}
                  >
                    <strong style={{ color: 'var(--text-primary)' }}>Note: </strong>
                    {order.adminNotes}
                  </p>
                )}

                {order.status === 'pending' && (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      disabled={cancellingId === order.id}
                      onClick={() => handleCancel(order.id)}
                      className="text-xs font-medium text-red-400 hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
