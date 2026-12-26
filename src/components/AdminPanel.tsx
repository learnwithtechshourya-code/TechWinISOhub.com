import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Database,
  Disc3,
  Edit3,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Mail,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ADMIN_EMAIL } from '../lib/firebase';
import {
  deleteFaq,
  deleteMessage,
  deleteOrder,
  deleteTutorial,
  deleteVirtualUsb,
  deleteWindowsIso,
  fetchAllMessages,
  fetchAllOrders,
  formatFirestoreDate,
  saveFaq,
  saveTutorial,
  saveVirtualUsb,
  saveWindowsIso,
  seedStarterCatalog,
  updateMessageAdmin,
  updateOrderAdmin,
  type ContactMessageRecord,
  type MessageStatus,
  type OrderRecord,
  type OrderStatus,
  type StoredFaqItem,
  type StoredTutorial,
  type StoredVirtualUsb,
  type StoredWindowsIso,
} from '../lib/firestoreCatalog';
import { extractFriendlyErrorMessage } from '../lib/validation';
import {
  ConfirmDeleteModal,
  FaqEditorModal,
  MessageEditorModal,
  OrderEditorModal,
  TutorialEditorModal,
  VirtualUsbEditorModal,
  WindowsIsoEditorModal,
} from './AdminEditors';

type AdminTab =
  | 'overview'
  | 'virtual-usbs'
  | 'orders'
  | 'messages'
  | 'windows-isos'
  | 'tutorials'
  | 'faqs';

interface AdminPanelProps {
  virtualUsbs: StoredVirtualUsb[];
  windowsIsos: StoredWindowsIso[];
  tutorials: StoredTutorial[];
  faqs: StoredFaqItem[];
  catalogIsSeeded: boolean;
  onRefreshCatalog: () => Promise<void>;
  onNavigateHome: () => void;
  onNavigateLogin: () => void;
}

const ORDER_BADGES: Record<OrderStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  processing: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  fulfilled: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
};

const MSG_BADGES: Record<MessageStatus, string> = {
  new: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  read: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  resolved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
};

const NAV_ITEMS: { key: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'virtual-usbs', label: 'Virtual USBs', icon: ShoppingBag },
  { key: 'orders', label: 'Orders', icon: Package },
  { key: 'messages', label: 'Messages', icon: Mail },
  { key: 'windows-isos', label: 'Windows ISOs', icon: Disc3 },
  { key: 'tutorials', label: 'Tutorials', icon: BookOpen },
  { key: 'faqs', label: 'FAQs', icon: HelpCircle },
];

export function AdminPanel({
  virtualUsbs,
  windowsIsos,
  tutorials,
  faqs,
  catalogIsSeeded,
  onRefreshCatalog,
  onNavigateHome,
  onNavigateLogin,
}: AdminPanelProps) {
  const { user, authReady, isAdmin } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Modal state
  const [editingUsb, setEditingUsb] = useState<{ item: StoredVirtualUsb | null; isNew: boolean } | null>(null);
  const [editingIso, setEditingIso] = useState<{ item: StoredWindowsIso | null; isNew: boolean } | null>(null);
  const [editingTut, setEditingTut] = useState<{ item: StoredTutorial | null; isNew: boolean } | null>(null);
  const [editingFaq, setEditingFaq] = useState<{ item: StoredFaqItem | null; isNew: boolean } | null>(null);
  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [editingMsg, setEditingMsg] = useState<ContactMessageRecord | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    label: string;
    run: () => Promise<void>;
  } | null>(null);

  const showToast = useCallback((kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  }, []);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [ordList, msgList] = await Promise.all([
        fetchAllOrders(),
        fetchAllMessages(),
        onRefreshCatalog(),
      ]);
      setOrders(ordList);
      setMessages(msgList);
    } catch (err) {
      showToast('err', extractFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin, onRefreshCatalog, showToast]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAll();
    }
  }, [authReady, isAdmin, loadAll]);

  const handleSeedCatalog = async () => {
    setSaving(true);
    try {
      const counts = await seedStarterCatalog();
      await onRefreshCatalog();
      showToast(
        'ok',
        `Seeded ${counts.usbs} Virtual USBs, ${counts.isos} ISOs, ${counts.tutorials} tutorials, and ${counts.faqs} FAQs into Firestore.`
      );
    } catch (err) {
      showToast('err', extractFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const unreadMessagesCount = messages.filter((m) => m.status === 'new').length;
  const totalOrderRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.subtotal, 0);

  const q = search.trim().toLowerCase();

  const filteredUsbs = useMemo(
    () =>
      virtualUsbs.filter(
        (u) => !q || u.name.toLowerCase().includes(q) || u.format.toLowerCase().includes(q)
      ),
    [virtualUsbs, q]
  );

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (statusFilter !== 'all' && o.status !== statusFilter) return false;
        if (!q) return true;
        return (
          o.orderRef.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q)
        );
      }),
    [orders, statusFilter, q]
  );

  const filteredMessages = useMemo(
    () =>
      messages.filter((m) => {
        if (statusFilter !== 'all' && m.status !== statusFilter) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.topic.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q)
        );
      }),
    [messages, statusFilter, q]
  );

  const filteredIsos = useMemo(
    () =>
      windowsIsos.filter(
        (i) => !q || i.name.toLowerCase().includes(q) || i.version.toLowerCase().includes(q)
      ),
    [windowsIsos, q]
  );

  const filteredTutorials = useMemo(
    () =>
      tutorials.filter(
        (t) => !q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      ),
    [tutorials, q]
  );

  const filteredFaqs = useMemo(
    () =>
      faqs.filter(
        (f) =>
          !q ||
          f.question.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q)
      ),
    [faqs, q]
  );

  if (!authReady) {
    return (
      <section className="py-20 flex items-center justify-center px-5">
        <div className="glass-surface rounded-2xl p-8 max-w-md w-full text-center space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto" style={{ color: 'var(--accent-secondary)' }} />
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Verifying your account session...
          </p>
        </div>
      </section>
    );
  }

  if (!user || !isAdmin) {
    return (
      <section className="py-16 sm:py-24 px-5">
        <div className="glass-surface rounded-2xl p-8 sm:p-10 max-w-lg mx-auto text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-[#00D4FF] border border-[#00D4FF]/25 inline-flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Admin Access Required
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {!user
                ? 'Please sign in with the verified administrator account to access the Tech WinISO Hub Admin Panel.'
                : !user.emailVerified
                  ? `Signed in as ${user.email}, but your email is not verified yet. Verify your email address from the Account page first.`
                  : `Signed in as ${user.email}. Only the authorized administrator (${ADMIN_EMAIL}) can open this console.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onNavigateHome}
              className="btn-glass-secondary px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Back to Home
            </button>
            <button
              type="button"
              onClick={onNavigateLogin}
              className="btn-electric px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              {user ? 'Open Account' : 'Sign In'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const currentNavLabel = NAV_ITEMS.find((n) => n.key === tab)?.label ?? 'Overview';

  const switchTab = (next: AdminTab) => {
    setTab(next);
    setSearch('');
    setStatusFilter('all');
    setSidebarOpen(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Mobile sidebar trigger */}
        <div className="lg:hidden w-full flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((p) => !p)}
            className="btn-glass-secondary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>{currentNavLabel}</span>
          </button>
          <button
            type="button"
            onClick={onNavigateHome}
            className="text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
            style={{ color: 'var(--accent-secondary)' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Storefront</span>
          </button>
        </div>

        {/* Left Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-[248px] shrink-0 glass-surface rounded-2xl p-3 space-y-1`}
        >
          <div className="px-3 py-2.5 mb-1 border-b" style={{ borderColor: 'var(--divider)' }}>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-secondary)' }}>
              Admin Console
            </p>
            <p className="text-xs truncate mt-0.5 font-mono-tech" style={{ color: 'var(--text-muted)' }}>
              {user.email}
            </p>
          </div>

          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            const badge =
              key === 'orders'
                ? pendingOrdersCount
                : key === 'messages'
                  ? unreadMessagesCount
                  : 0;
            return (
              <button
                key={key}
                type="button"
                onClick={() => switchTab(key)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                  active ? 'bg-[#1677FF] text-white' : 'hover:bg-blue-500/10'
                }`}
                style={active ? undefined : { color: 'var(--text-secondary)' }}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`font-mono-tech text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                      active ? 'bg-white/20 text-white' : 'bg-[#00D4FF]/15 text-[#00D4FF]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t" style={{ borderColor: 'var(--divider)' }}>
            <button
              type="button"
              onClick={onNavigateHome}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer hover:bg-blue-500/10"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>View Storefront</span>
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          {/* Top Context Bar */}
          <div className="glass-surface rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Admin / <span style={{ color: 'var(--accent-secondary)' }}>{currentNavLabel}</span>
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                {currentNavLabel}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!catalogIsSeeded && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSeedCatalog}
                  className="btn-electric inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>{saving ? 'Seeding...' : 'Seed Starter Catalog'}</span>
                </button>
              )}
              <button
                type="button"
                disabled={loading}
                onClick={loadAll}
                className="btn-glass-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {toast && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${
                toast.kind === 'ok'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {toast.kind === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{toast.text}</span>
              </span>
              <button type="button" onClick={() => setToast(null)} className="cursor-pointer opacity-70 hover:opacity-100">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {!catalogIsSeeded && (
            <div
              className="rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{
                backgroundColor: 'rgba(22, 119, 255, 0.08)',
                borderColor: 'rgba(0, 212, 255, 0.25)',
              }}
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Your storefront is currently showing built-in defaults
                </p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Click <strong>Seed Starter Catalog</strong> once to save all Virtual USB kits, Windows ISOs, Tutorials, and FAQs to Firestore so you can edit or delete them live.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSeedCatalog}
                className="btn-electric px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                Seed Starter Catalog
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: 'Total Orders', value: orders.length, sub: `${pendingOrdersCount} pending` },
                  { label: 'Order Value', value: `₹${totalOrderRevenue}`, sub: 'Excl. cancelled' },
                  { label: 'Unread Messages', value: unreadMessagesCount, sub: `${messages.length} total` },
                  { label: 'Virtual USB Kits', value: virtualUsbs.length, sub: `${tutorials.length} tutorials · ${faqs.length} FAQs` },
                ].map((stat) => (
                  <div key={stat.label} className="glass-surface rounded-2xl p-5 space-y-1">
                    <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      {stat.label}
                    </p>
                    <p
                      className="font-display text-2xl sm:text-3xl font-bold font-mono-tech"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {stat.value}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--accent-secondary)' }}>
                      {stat.sub}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <div className="glass-surface rounded-2xl overflow-hidden">
                  <div
                    className="px-5 py-3.5 border-b flex items-center justify-between"
                    style={{ borderColor: 'var(--divider)' }}
                  >
                    <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => switchTab('orders')}
                      className="text-xs font-semibold cursor-pointer"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      View All
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="p-6 text-sm text-center" style={{ color: 'var(--text-muted)' }}>
                      No customer orders yet.
                    </p>
                  ) : (
                    <div className="divide-y" style={{ borderColor: 'var(--divider)' }}>
                      {orders.slice(0, 5).map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => setEditingOrder(o)}
                          className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-blue-500/5"
                        >
                          <div className="min-w-0">
                            <p className="font-mono-tech text-xs font-bold" style={{ color: 'var(--accent-secondary)' }}>
                              {o.orderRef}
                            </p>
                            <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                              {o.customerName} · {o.customerEmail}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${ORDER_BADGES[o.status]}`}>
                              {o.status}
                            </span>
                            <span className="font-mono-tech text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                              ₹{o.subtotal}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="glass-surface rounded-2xl overflow-hidden">
                  <div
                    className="px-5 py-3.5 border-b flex items-center justify-between"
                    style={{ borderColor: 'var(--divider)' }}
                  >
                    <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Recent Inquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => switchTab('messages')}
                      className="text-xs font-semibold cursor-pointer"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      View All
                    </button>
                  </div>
                  {messages.length === 0 ? (
                    <p className="p-6 text-sm text-center" style={{ color: 'var(--text-muted)' }}>
                      No contact messages yet.
                    </p>
                  ) : (
                    <div className="divide-y" style={{ borderColor: 'var(--divider)' }}>
                      {messages.slice(0, 5).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setEditingMsg(m)}
                          className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-blue-500/5"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                              {m.topic}
                            </p>
                            <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                              {m.name} · {formatFirestoreDate(m.createdAt)}
                            </p>
                          </div>
                          <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border shrink-0 ${MSG_BADGES[m.status]}`}>
                            {m.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Toolbar for list tabs */}
          {tab !== 'overview' && (
            <div className="glass-surface rounded-2xl overflow-hidden">
              <div
                className="p-4 border-b flex flex-wrap items-center justify-between gap-3"
                style={{ borderColor: 'var(--divider)' }}
              >
                <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[200px]">
                  <div className="relative flex-1 max-w-xs">
                    <Search
                      className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: 'var(--text-muted)' }}
                    />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Filter entries..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none focus:border-[#00D4FF]"
                      style={{
                        backgroundColor: 'var(--input-bg)',
                        borderColor: 'var(--glass-border)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  {tab === 'orders' && (
                    <div className="flex items-center gap-1 overflow-x-auto">
                      {(['all', 'pending', 'processing', 'fulfilled', 'cancelled'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setStatusFilter(s)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold capitalize cursor-pointer whitespace-nowrap ${
                            statusFilter === s ? 'bg-[#1677FF] text-white' : 'hover:bg-blue-500/10'
                          }`}
                          style={statusFilter === s ? undefined : { color: 'var(--text-secondary)' }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}

                  {tab === 'messages' && (
                    <div className="flex items-center gap-1 overflow-x-auto">
                      {(['all', 'new', 'read', 'resolved'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setStatusFilter(s)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold capitalize cursor-pointer whitespace-nowrap ${
                            statusFilter === s ? 'bg-[#1677FF] text-white' : 'hover:bg-blue-500/10'
                          }`}
                          style={statusFilter === s ? undefined : { color: 'var(--text-secondary)' }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {tab === 'virtual-usbs' && (
                  <button
                    type="button"
                    onClick={() => setEditingUsb({ item: null, isNew: true })}
                    className="btn-electric inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Virtual USB</span>
                  </button>
                )}
                {tab === 'windows-isos' && (
                  <button
                    type="button"
                    onClick={() => setEditingIso({ item: null, isNew: true })}
                    className="btn-electric inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Windows ISO</span>
                  </button>
                )}
                {tab === 'tutorials' && (
                  <button
                    type="button"
                    onClick={() => setEditingTut({ item: null, isNew: true })}
                    className="btn-electric inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Tutorial</span>
                  </button>
                )}
                {tab === 'faqs' && (
                  <button
                    type="button"
                    onClick={() => setEditingFaq({ item: null, isNew: true })}
                    className="btn-electric inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add FAQ</span>
                  </button>
                )}
              </div>

              {/* VIRTUAL USBS TABLE */}
              {tab === 'virtual-usbs' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                        <th className="px-5 py-3 font-semibold">Product</th>
                        <th className="px-4 py-3 font-semibold">Format</th>
                        <th className="px-4 py-3 font-semibold text-right">Starting Price</th>
                        <th className="px-4 py-3 font-semibold text-right">Order</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm" style={{ borderColor: 'var(--divider)' }}>
                      {filteredUsbs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                            No Virtual USB products match your search.
                          </td>
                        </tr>
                      ) : (
                        filteredUsbs.map((u) => (
                          <tr key={u.id} className="hover:bg-blue-500/5">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={u.image}
                                  alt={u.imageAlt}
                                  className="w-11 h-8 rounded-lg object-cover bg-[#050B18] shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                                    {u.name}
                                  </p>
                                  <p className="text-xs font-mono-tech truncate" style={{ color: 'var(--text-muted)' }}>
                                    {u.id}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                              {u.format}
                            </td>
                            <td className="px-4 py-3 text-right font-mono-tech font-semibold" style={{ color: 'var(--text-primary)' }}>
                              ₹{u.variants[0]?.price ?? 0}
                            </td>
                            <td className="px-4 py-3 text-right font-mono-tech text-xs" style={{ color: 'var(--text-muted)' }}>
                              {u.sortOrder}
                            </td>
                            <td className="px-5 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingUsb({ item: u, isNew: !u.inFirestore })}
                                  className="p-2 rounded-lg cursor-pointer hover:bg-blue-500/15"
                                  style={{ color: 'var(--accent-secondary)' }}
                                  aria-label={`Edit ${u.name}`}
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                {u.inFirestore && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPendingDelete({
                                        label: u.name,
                                        run: async () => {
                                          await deleteVirtualUsb(u.id);
                                          await onRefreshCatalog();
                                        },
                                      })
                                    }
                                    className="p-2 rounded-lg cursor-pointer hover:bg-red-500/15 text-red-400"
                                    aria-label={`Delete ${u.name}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ORDERS TABLE */}
              {tab === 'orders' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                        <th className="px-5 py-3 font-semibold">Order Ref</th>
                        <th className="px-4 py-3 font-semibold">Customer</th>
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold text-right">Total</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm" style={{ borderColor: 'var(--divider)' }}>
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                            Loading orders...
                          </td>
                        </tr>
                      ) : filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                            No orders found. Customer checkouts from the Virtual USB bag will show up here.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-blue-500/5">
                            <td className="px-5 py-3 font-mono-tech text-xs font-bold" style={{ color: 'var(--accent-secondary)' }}>
                              {o.orderRef}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-xs" style={{ color: 'var(--text-primary)' }}>{o.customerName}</p>
                              <p className="text-xs font-mono-tech" style={{ color: 'var(--text-muted)' }}>{o.customerEmail}</p>
                            </td>
                            <td className="px-4 py-3 text-xs font-mono-tech" style={{ color: 'var(--text-secondary)' }}>
                              {formatFirestoreDate(o.createdAt)}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${ORDER_BADGES[o.status]}`}>
                                {o.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right font-mono-tech font-bold" style={{ color: 'var(--text-primary)' }}>
                              ₹{o.subtotal}
                            </td>
                            <td className="px-5 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingOrder(o)}
                                  className="p-2 rounded-lg cursor-pointer hover:bg-blue-500/15"
                                  style={{ color: 'var(--accent-secondary)' }}
                                  aria-label={`Manage order ${o.orderRef}`}
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDelete({
                                      label: `order ${o.orderRef}`,
                                      run: async () => {
                                        await deleteOrder(o.id);
                                        setOrders((prev) => prev.filter((x) => x.id !== o.id));
                                      },
                                    })
                                  }
                                  className="p-2 rounded-lg cursor-pointer hover:bg-red-500/15 text-red-400"
                                  aria-label={`Delete order ${o.orderRef}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* MESSAGES TABLE */}
              {tab === 'messages' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                        <th className="px-5 py-3 font-semibold">Sender</th>
                        <th className="px-4 py-3 font-semibold">Topic &amp; Snippet</th>
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm" style={{ borderColor: 'var(--divider)' }}>
                      {loading ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                            Loading messages...
                          </td>
                        </tr>
                      ) : filteredMessages.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                            No contact inquiries yet.
                          </td>
                        </tr>
                      ) : (
                        filteredMessages.map((m) => (
                          <tr key={m.id} className="hover:bg-blue-500/5">
                            <td className="px-5 py-3">
                              <p className="font-medium text-xs" style={{ color: 'var(--text-primary)' }}>{m.name}</p>
                              <p className="text-xs font-mono-tech" style={{ color: 'var(--text-muted)' }}>{m.email}</p>
                            </td>
                            <td className="px-4 py-3 max-w-xs">
                              <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{m.topic}</p>
                              <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{m.message}</p>
                            </td>
                            <td className="px-4 py-3 text-xs font-mono-tech whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                              {formatFirestoreDate(m.createdAt)}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${MSG_BADGES[m.status]}`}>
                                {m.status}
                              </span>
                            </td>
                            <td className="px-5 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingMsg(m)}
                                  className="p-2 rounded-lg cursor-pointer hover:bg-blue-500/15"
                                  style={{ color: 'var(--accent-secondary)' }}
                                  aria-label={`View message from ${m.name}`}
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDelete({
                                      label: `message from ${m.name}`,
                                      run: async () => {
                                        await deleteMessage(m.id);
                                        setMessages((prev) => prev.filter((x) => x.id !== m.id));
                                      },
                                    })
                                  }
                                  className="p-2 rounded-lg cursor-pointer hover:bg-red-500/15 text-red-400"
                                  aria-label={`Delete message from ${m.name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* WINDOWS ISOS TABLE */}
              {tab === 'windows-isos' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                        <th className="px-5 py-3 font-semibold">Release</th>
                        <th className="px-4 py-3 font-semibold">Version / Build</th>
                        <th className="px-4 py-3 font-semibold">Lifecycle</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm" style={{ borderColor: 'var(--divider)' }}>
                      {filteredIsos.map((iso) => (
                        <tr key={iso.id} className="hover:bg-blue-500/5">
                          <td className="px-5 py-3">
                            <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{iso.name}</p>
                            <p className="text-xs font-mono-tech" style={{ color: 'var(--text-muted)' }}>{iso.id}</p>
                          </td>
                          <td className="px-4 py-3 text-xs font-mono-tech" style={{ color: 'var(--accent-secondary)' }}>
                            {iso.version} · {iso.build}
                          </td>
                          <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {iso.supportStatus}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingIso({ item: iso, isNew: !iso.inFirestore })}
                                className="p-2 rounded-lg cursor-pointer hover:bg-blue-500/15"
                                style={{ color: 'var(--accent-secondary)' }}
                                aria-label={`Edit ${iso.name}`}
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {iso.inFirestore && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDelete({
                                      label: iso.name,
                                      run: async () => {
                                        await deleteWindowsIso(iso.id);
                                        await onRefreshCatalog();
                                      },
                                    })
                                  }
                                  className="p-2 rounded-lg cursor-pointer hover:bg-red-500/15 text-red-400"
                                  aria-label={`Delete ${iso.name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* TUTORIALS TABLE */}
              {tab === 'tutorials' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                        <th className="px-5 py-3 font-semibold">Title</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold">Read Time</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm" style={{ borderColor: 'var(--divider)' }}>
                      {filteredTutorials.map((t) => (
                        <tr key={t.id} className="hover:bg-blue-500/5">
                          <td className="px-5 py-3 max-w-md">
                            <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{t.title}</p>
                            <p className="text-xs font-mono-tech truncate" style={{ color: 'var(--text-muted)' }}>{t.id}</p>
                          </td>
                          <td className="px-4 py-3 text-xs" style={{ color: 'var(--accent-secondary)' }}>
                            {t.category}
                          </td>
                          <td className="px-4 py-3 text-xs font-mono-tech" style={{ color: 'var(--text-secondary)' }}>
                            {t.readTime}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingTut({ item: t, isNew: !t.inFirestore })}
                                className="p-2 rounded-lg cursor-pointer hover:bg-blue-500/15"
                                style={{ color: 'var(--accent-secondary)' }}
                                aria-label={`Edit ${t.title}`}
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {t.inFirestore && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDelete({
                                      label: t.title,
                                      run: async () => {
                                        await deleteTutorial(t.id);
                                        await onRefreshCatalog();
                                      },
                                    })
                                  }
                                  className="p-2 rounded-lg cursor-pointer hover:bg-red-500/15 text-red-400"
                                  aria-label={`Delete ${t.title}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* FAQS TABLE */}
              {tab === 'faqs' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                        <th className="px-5 py-3 font-semibold">Question</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold text-right">Order</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-sm" style={{ borderColor: 'var(--divider)' }}>
                      {filteredFaqs.map((f) => (
                        <tr key={f.id} className="hover:bg-blue-500/5">
                          <td className="px-5 py-3 max-w-md">
                            <p className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>{f.question}</p>
                          </td>
                          <td className="px-4 py-3 text-xs" style={{ color: 'var(--accent-secondary)' }}>
                            {f.category}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-tech text-xs" style={{ color: 'var(--text-muted)' }}>
                            {f.sortOrder}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingFaq({ item: f, isNew: !f.inFirestore })}
                                className="p-2 rounded-lg cursor-pointer hover:bg-blue-500/15"
                                style={{ color: 'var(--accent-secondary)' }}
                                aria-label={`Edit FAQ`}
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {f.inFirestore && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDelete({
                                      label: f.question,
                                      run: async () => {
                                        await deleteFaq(f.id);
                                        await onRefreshCatalog();
                                      },
                                    })
                                  }
                                  className="p-2 rounded-lg cursor-pointer hover:bg-red-500/15 text-red-400"
                                  aria-label={`Delete FAQ`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Editor Modals */}
      {editingUsb && (
        <VirtualUsbEditorModal
          initial={editingUsb.item}
          isNew={editingUsb.isNew}
          busy={saving}
          onClose={() => setEditingUsb(null)}
          onSave={async (data) => {
            setSaving(true);
            try {
              await saveVirtualUsb(data, editingUsb.isNew);
              await onRefreshCatalog();
              setEditingUsb(null);
              showToast('ok', `Saved ${data.name}.`);
            } catch (err) {
              showToast('err', extractFriendlyErrorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {editingIso && (
        <WindowsIsoEditorModal
          initial={editingIso.item}
          isNew={editingIso.isNew}
          busy={saving}
          onClose={() => setEditingIso(null)}
          onSave={async (data) => {
            setSaving(true);
            try {
              await saveWindowsIso(data, editingIso.isNew);
              await onRefreshCatalog();
              setEditingIso(null);
              showToast('ok', `Saved ${data.name}.`);
            } catch (err) {
              showToast('err', extractFriendlyErrorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {editingTut && (
        <TutorialEditorModal
          initial={editingTut.item}
          isNew={editingTut.isNew}
          busy={saving}
          onClose={() => setEditingTut(null)}
          onSave={async (data) => {
            setSaving(true);
            try {
              await saveTutorial(data, editingTut.isNew);
              await onRefreshCatalog();
              setEditingTut(null);
              showToast('ok', `Saved "${data.title}".`);
            } catch (err) {
              showToast('err', extractFriendlyErrorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {editingFaq && (
        <FaqEditorModal
          initial={editingFaq.item}
          isNew={editingFaq.isNew}
          busy={saving}
          onClose={() => setEditingFaq(null)}
          onSave={async (data) => {
            setSaving(true);
            try {
              await saveFaq(data, editingFaq.isNew);
              await onRefreshCatalog();
              setEditingFaq(null);
              showToast('ok', 'FAQ saved.');
            } catch (err) {
              showToast('err', extractFriendlyErrorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {editingOrder && (
        <OrderEditorModal
          order={editingOrder}
          busy={saving}
          onClose={() => setEditingOrder(null)}
          onSave={async (orderId, status, adminNotes) => {
            setSaving(true);
            try {
              await updateOrderAdmin(orderId, status, adminNotes);
              setOrders((prev) =>
                prev.map((o) => (o.id === orderId ? { ...o, status, adminNotes } : o))
              );
              setEditingOrder(null);
              showToast('ok', 'Order updated.');
            } catch (err) {
              showToast('err', extractFriendlyErrorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {editingMsg && (
        <MessageEditorModal
          message={editingMsg}
          busy={saving}
          onClose={() => setEditingMsg(null)}
          onSave={async (msgId, status, adminNotes) => {
            setSaving(true);
            try {
              await updateMessageAdmin(msgId, status, adminNotes);
              setMessages((prev) =>
                prev.map((m) => (m.id === msgId ? { ...m, status, adminNotes } : m))
              );
              setEditingMsg(null);
              showToast('ok', 'Message status updated.');
            } catch (err) {
              showToast('err', extractFriendlyErrorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {pendingDelete && (
        <ConfirmDeleteModal
          label={pendingDelete.label}
          busy={saving}
          onClose={() => setPendingDelete(null)}
          onConfirm={async () => {
            setSaving(true);
            try {
              await pendingDelete.run();
              setPendingDelete(null);
              showToast('ok', `Deleted ${pendingDelete.label}.`);
            } catch (err) {
              showToast('err', extractFriendlyErrorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        />
      )}
    </div>
  );
}
