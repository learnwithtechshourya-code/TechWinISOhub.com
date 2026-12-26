import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { VIRTUAL_USBS, type VirtualUsbProduct } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../lib/firestoreCatalog';
import { extractFriendlyErrorMessage } from '../lib/validation';

export interface CartItem {
  productId: string;
  name: string;
  variantId: string;
  variantLabel: string;
  price: number;
  image: string;
  qty: number;
}

interface VirtualUsbSectionProps {
  products?: VirtualUsbProduct[];
  onOpenStorePage: () => void;
  onSelectProductPage: (productId: string) => void;
}

export function VirtualUsbSection({
  products = VIRTUAL_USBS,
  onOpenStorePage,
  onSelectProductPage,
}: VirtualUsbSectionProps) {
  return (
    <section id="virtual-usb" className="scroll-mt-24 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
          <div className="max-w-2xl">
            <p
              className="text-sm font-medium mb-1.5"
              style={{ color: 'var(--accent-secondary)' }}
            >
              Digital Deployment Toolkits
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance"
              style={{ color: 'var(--text-primary)' }}
            >
              Shop Virtual USB
            </h2>
            <p
              className="mt-2.5 text-sm sm:text-base leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Click any Virtual USB toolkit to open its dedicated store page, pick your layout size, and view everything included.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenStorePage}
            className="btn-electric inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>Open Store Page</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => (
            <article
              key={product.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectProductPage(product.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProductPage(product.id);
                }
              }}
              aria-label={`Open ${product.name} page`}
              className="glass-surface glass-surface-interactive rounded-2xl overflow-hidden flex flex-col h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050B18]">
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050B18]/70 via-transparent to-transparent pointer-events-none" />
              </div>

              <div className="p-5 flex flex-col flex-1">
                <p
                  className="text-xs font-medium"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  {product.format}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-3">
                  <h3
                    className="font-display text-lg font-bold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {product.name}
                  </h3>
                  <span
                    className="font-mono-tech text-base font-bold shrink-0"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    From ₹{product.variants[0]?.price ?? 0}
                  </span>
                </div>

                <p
                  className="text-sm leading-relaxed mt-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {product.description}
                </p>

                <div className="mt-auto pt-4 flex items-center justify-between gap-2 text-sm font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                  <span>View &amp; Buy</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onClearCart: () => void;
  onGoToSignIn: () => void;
  onOpenMyOrders: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onGoToSignIn,
  onOpenMyOrders,
}: CartDrawerProps) {
  const { user } = useAuth();
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setOrderRef(null);
      setCheckoutError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = async () => {
    if (!user) {
      onClose();
      onGoToSignIn();
      return;
    }
    if (!user.emailVerified) {
      setCheckoutError('Please verify your email address on the Account page before placing an order.');
      return;
    }
    if (!user.email) {
      setCheckoutError('Your account is missing an email address.');
      return;
    }

    setCheckoutError('');
    setSubmitting(true);
    try {
      const ref = await createOrder({
        userId: user.uid,
        customerName: user.displayName || user.email.split('@')[0] || 'Customer',
        customerEmail: user.email,
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          variantId: item.variantId,
          variantLabel: item.variantLabel,
          price: item.price,
          qty: item.qty,
        })),
      });
      setOrderRef(ref);
      onClearCart();
    } catch (err) {
      setCheckoutError(extractFriendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex justify-end bg-slate-950/70 backdrop-blur-sm animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Virtual USB Shopping Bag"
    >
      <aside
        className="w-full max-w-md h-full glass-modal flex flex-col border-l"
        style={{ borderColor: 'var(--divider)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="shrink-0 px-6 py-5 border-b flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--divider)' }}
        >
          <div>
            <h2
              className="font-display text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Virtual USB Bag
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Digital toolkit order request
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg cursor-pointer transition-colors hover:bg-blue-500/10"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6">
          {orderRef ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-10">
              <div className="w-14 h-14 rounded-2xl bg-[#1677FF]/15 text-[#00D4FF] inline-flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3
                className="font-display text-xl font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                Order Saved
              </h3>
              <p
                className="text-sm leading-relaxed max-w-xs"
                style={{ color: 'var(--text-secondary)' }}
              >
                Your order request is saved with status pending. Reference ID:{' '}
                <span className="font-mono-tech font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                  {orderRef}
                </span>
                .
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMyOrders();
                  }}
                  className="btn-electric px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  View My Orders
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-glass-secondary px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <ShoppingBag
                className="w-10 h-10 opacity-40"
                style={{ color: 'var(--accent-secondary)' }}
              />
              <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                Your bag is empty
              </p>
              <p className="text-sm max-w-xs" style={{ color: 'var(--text-muted)' }}>
                Pick a Virtual USB toolkit layout to prepare your deployment pack.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-4 pb-4 border-b"
                  style={{ borderColor: 'var(--divider)' }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 rounded-xl object-cover shrink-0 bg-[#050B18]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className="text-sm font-semibold truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variantId)}
                        className="p-1 rounded-md cursor-pointer transition-colors hover:bg-red-500/15 hover:text-red-400"
                        style={{ color: 'var(--text-muted)' }}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {item.variantLabel}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, -1)}
                          className="w-7 h-7 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors hover:border-[#00D4FF]/50"
                          style={{
                            borderColor: 'var(--glass-border)',
                            color: 'var(--text-primary)',
                          }}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className="text-xs font-semibold font-mono-tech w-5 text-center"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, 1)}
                          className="w-7 h-7 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors hover:border-[#00D4FF]/50"
                          style={{
                            borderColor: 'var(--glass-border)',
                            color: 'var(--text-primary)',
                          }}
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span
                        className="text-sm font-bold font-mono-tech"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {!orderRef && items.length > 0 && (
          <div
            className="shrink-0 p-6 border-t space-y-3"
            style={{ borderColor: 'var(--divider)' }}
          >
            {checkoutError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 rounded-lg px-3 py-2">
                {checkoutError}
              </p>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Subtotal
              </span>
              <span
                className="font-display text-xl font-bold font-mono-tech"
                style={{ color: 'var(--text-primary)' }}
              >
                ₹{subtotal}
              </span>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleCheckout}
              className="btn-electric w-full py-3 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Submitting Order...'
                : user
                  ? 'Place Order Request'
                  : 'Sign In to Place Order'}
            </button>
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
}
