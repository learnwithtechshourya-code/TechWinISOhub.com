import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cpu,
  Disc3,
  ExternalLink,
  FileText,
  Film,
  Globe,
  HardDrive,
  Layers,
  Lock,
  Mail,
  MessageSquare,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import heroWindowsGlass from './assets/images/hero_windows_glass_1798278494028.jpg';
import {
  FAQ_ITEMS,
  SOFTWARE_CATEGORIES,
  TUTORIALS,
  VIRTUAL_USBS,
  WINDOWS_ISOS,
  type SoftwareCategory,
  type SoftwareCategoryId,
  type TutorialItem,
} from './data/catalog';
import {
  fetchFaqs,
  fetchTutorials,
  fetchVirtualUsbs,
  fetchWindowsIsos,
  type StoredFaqItem,
  type StoredTutorial,
  type StoredVirtualUsb,
  type StoredWindowsIso,
} from './lib/firestoreCatalog';
import { toPresetKeyOrUrl } from './lib/mediaPresets';
import { Navbar, type ActivePageKey } from './components/Navbar';
import { BrandLogoMark, WindowsArtwork } from './components/WindowsArtwork';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { AuthPage } from './components/AuthPage';
import { AdminPanel } from './components/AdminPanel';
import { MyOrdersModal } from './components/MyOrdersModal';
import {
  CartDrawer,
  VirtualUsbSection,
  type CartItem,
} from './components/VirtualUsbSection';
import {
  VirtualUsbProductPage,
  VirtualUsbStorePage,
} from './components/VirtualUsbPages';
import { WindowsIsoPage } from './components/WindowsIsoPage';
import {
  LegalModal,
  SearchModal,
  SoftwareCategoryModal,
  TutorialModal,
  type LegalTopic,
} from './components/Modals';

const CATEGORY_ICONS: Record<SoftwareCategoryId, LucideIcon> = {
  browsers: Globe,
  productivity: FileText,
  security: ShieldCheck,
  utilities: Wrench,
  multimedia: Film,
  'system-tools': Cpu,
};

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem('winiso-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

function getInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem('winiso-cart');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return [];
}

const DEFAULT_STORED_USBS: StoredVirtualUsb[] = VIRTUAL_USBS.map((p, idx) => ({
  ...p,
  rawImage: toPresetKeyOrUrl(p.image),
  sortOrder: idx,
  inFirestore: false,
}));

const DEFAULT_STORED_ISOS: StoredWindowsIso[] = WINDOWS_ISOS.map((iso, idx) => ({
  ...iso,
  sortOrder: idx,
  inFirestore: false,
}));

const DEFAULT_STORED_TUTORIALS: StoredTutorial[] = TUTORIALS.map((t, idx) => ({
  ...t,
  rawImage: toPresetKeyOrUrl(t.image),
  sortOrder: idx,
  inFirestore: false,
}));

const DEFAULT_STORED_FAQS: StoredFaqItem[] = FAQ_ITEMS.map((f, idx) => ({
  ...f,
  sortOrder: idx,
  inFirestore: false,
}));

type AppRoute =
  | { page: 'home' }
  | { page: 'windows-iso'; isoId: string }
  | { page: 'virtual-usb-store' }
  | { page: 'virtual-usb-product'; productId: string }
  | { page: 'login' }
  | { page: 'admin' };

function parseRouteFromHash(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '');
  if (clean === '/login' || clean === '/login/') {
    return { page: 'login' };
  }
  if (clean === '/admin' || clean === '/admin/') {
    return { page: 'admin' };
  }
  if (clean === '/virtual-usb' || clean === '/virtual-usb/') {
    return { page: 'virtual-usb-store' };
  }
  const usbMatch = clean.match(/^\/virtual-usb\/([^/]+)$/);
  if (usbMatch) {
    return { page: 'virtual-usb-product', productId: usbMatch[1] };
  }
  const isoMatch = clean.match(/^\/windows-iso\/([^/]+)$/);
  if (isoMatch) {
    return { page: 'windows-iso', isoId: isoMatch[1] };
  }
  return { page: 'home' };
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseRouteFromHash(window.location.hash) : { page: 'home' }
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<SoftwareCategory | null>(null);
  const [activeSoftwareFilter, setActiveSoftwareFilter] = useState<'all' | SoftwareCategoryId>('all');
  const [selectedTutorial, setSelectedTutorial] = useState<TutorialItem | null>(null);
  const [legalTopic, setLegalTopic] = useState<LegalTopic>(null);
  const [cart, setCart] = useState<CartItem[]>(getInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);

  const [storedUsbs, setStoredUsbs] = useState<StoredVirtualUsb[]>(DEFAULT_STORED_USBS);
  const [storedIsos, setStoredIsos] = useState<StoredWindowsIso[]>(DEFAULT_STORED_ISOS);
  const [storedTutorials, setStoredTutorials] = useState<StoredTutorial[]>(DEFAULT_STORED_TUTORIALS);
  const [storedFaqs, setStoredFaqs] = useState<StoredFaqItem[]>(DEFAULT_STORED_FAQS);
  const [catalogIsSeeded, setCatalogIsSeeded] = useState(false);

  const refreshCatalog = useCallback(async () => {
    try {
      const [usbs, isos, tuts, faqs] = await Promise.all([
        fetchVirtualUsbs(),
        fetchWindowsIsos(),
        fetchTutorials(),
        fetchFaqs(),
      ]);
      const hasAny =
        usbs.length > 0 || isos.length > 0 || tuts.length > 0 || faqs.length > 0;
      setCatalogIsSeeded(hasAny);
      setStoredUsbs(usbs.length > 0 ? usbs : DEFAULT_STORED_USBS);
      setStoredIsos(isos.length > 0 ? isos : DEFAULT_STORED_ISOS);
      setStoredTutorials(tuts.length > 0 ? tuts : DEFAULT_STORED_TUTORIALS);
      setStoredFaqs(faqs.length > 0 ? faqs : DEFAULT_STORED_FAQS);
    } catch (err) {
      console.error('Using built-in catalog fallback:', err);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteFromHash(window.location.hash);
      setRoute(next);
      if (next.page !== 'home') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHome = (sectionId?: string) => {
    setRoute({ page: 'home' });
    if (sectionId) {
      window.history.replaceState(null, '', `#${sectionId}`);
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    } else {
      window.location.hash = '#/';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateIsoPage = (isoId: string) => {
    window.location.hash = `#/windows-iso/${isoId}`;
    setRoute({ page: 'windows-iso', isoId });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateVirtualUsbStore = () => {
    window.location.hash = '#/virtual-usb';
    setRoute({ page: 'virtual-usb-store' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateVirtualUsbProduct = (productId: string) => {
    window.location.hash = `#/virtual-usb/${productId}`;
    setRoute({ page: 'virtual-usb-product', productId });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateLogin = () => {
    window.location.hash = '#/login';
    setRoute({ page: 'login' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateAdmin = () => {
    window.location.hash = '#/admin';
    setRoute({ page: 'admin' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeNavPage: ActivePageKey =
    route.page === 'windows-iso'
      ? 'windows-iso'
      : route.page === 'virtual-usb-store' || route.page === 'virtual-usb-product'
        ? 'virtual-usb'
        : route.page === 'login'
          ? 'login'
          : route.page === 'admin'
            ? 'admin'
            : 'home';

  const currentIso =
    route.page === 'windows-iso'
      ? storedIsos.find((i) => i.id === route.isoId) ?? storedIsos[0]
      : null;

  const currentUsbProduct =
    route.page === 'virtual-usb-product'
      ? storedUsbs.find((p) => p.id === route.productId) ?? storedUsbs[0]
      : null;

  useEffect(() => {
    try {
      window.localStorage.setItem('winiso-cart', JSON.stringify(cart));
    } catch {
      // Ignore storage access errors
    }
  }, [cart]);

  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const handleAddToCart = (incoming: Omit<CartItem, 'qty'>) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === incoming.productId &&
          item.variantId === incoming.variantId
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...incoming, qty: 1 }];
    });
  };

  const handleUpdateQty = (
    productId: string,
    variantId: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.variantId === variantId)
        )
    );
  };

  const handleClearCart = () => setCart([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    try {
      window.localStorage.setItem('winiso-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredCategories = useMemo(() => {
    if (activeSoftwareFilter === 'all') return SOFTWARE_CATEGORIES;
    return SOFTWARE_CATEGORIES.filter((cat) => cat.id === activeSoftwareFilter);
  }, [activeSoftwareFilter]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const [featuredTutorial, ...secondaryTutorials] = storedTutorials;

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Deep navy gradient canvas + subtle perspective grid */}
      <div className="hub-canvas-bg" aria-hidden="true" />
      <div className="hub-grid-overlay" aria-hidden="true" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenSearch={() => setSearchOpen(true)}
          bagCount={totalBagCount}
          onOpenBag={() => setCartOpen(true)}
          activePage={activeNavPage}
          onNavigateHome={navigateHome}
          onNavigateVirtualUsb={navigateVirtualUsbStore}
          onNavigateLogin={navigateLogin}
          onNavigateAdmin={navigateAdmin}
          onOpenMyOrders={() => setMyOrdersOpen(true)}
        />

        <main className="flex-1">
          {route.page === 'login' ? (
            <AuthPage
              onNavigateHome={() => navigateHome()}
              onNavigateAdmin={navigateAdmin}
              onOpenMyOrders={() => setMyOrdersOpen(true)}
            />
          ) : route.page === 'admin' ? (
            <AdminPanel
              virtualUsbs={storedUsbs}
              windowsIsos={storedIsos}
              tutorials={storedTutorials}
              faqs={storedFaqs}
              catalogIsSeeded={catalogIsSeeded}
              onRefreshCatalog={refreshCatalog}
              onNavigateHome={() => navigateHome()}
              onNavigateLogin={navigateLogin}
            />
          ) : route.page === 'windows-iso' && currentIso ? (
            <WindowsIsoPage
              key={currentIso.id}
              iso={currentIso}
              allIsos={storedIsos}
              onNavigateHome={() => navigateHome()}
              onNavigateIso={navigateIsoPage}
              onNavigateVirtualUsb={navigateVirtualUsbStore}
            />
          ) : route.page === 'virtual-usb-store' ? (
            <VirtualUsbStorePage
              products={storedUsbs}
              onNavigateHome={() => navigateHome()}
              onSelectProduct={navigateVirtualUsbProduct}
              onAddToCart={handleAddToCart}
              totalBagCount={totalBagCount}
              onOpenCart={() => setCartOpen(true)}
            />
          ) : route.page === 'virtual-usb-product' && currentUsbProduct ? (
            <VirtualUsbProductPage
              key={currentUsbProduct.id}
              product={currentUsbProduct}
              allProducts={storedUsbs}
              onBackToStore={navigateVirtualUsbStore}
              onSelectProduct={navigateVirtualUsbProduct}
              onAddToCart={handleAddToCart}
              onOpenCart={() => setCartOpen(true)}
            />
          ) : (
            <>
              {/* HERO SECTION */}
          <section
            id="home"
            className="relative scroll-mt-16 pt-12 pb-20 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32 overflow-x-clip"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                <div className="lg:col-span-6 space-y-7">
                  <p
                    className="text-sm font-medium tracking-wide"
                    style={{ color: 'var(--accent-secondary)' }}
                  >
                    Verified Windows Resources &amp; Technology Guides
                  </p>

                  <h1
                    className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-balance"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Your Ultimate Destination for Windows &amp; Technology
                  </h1>

                  <p
                    className="text-base sm:text-lg leading-relaxed max-w-xl"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Explore Windows ISO resources, useful software, technology guides, and tutorials — all in one place.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href="#windows-iso"
                      className="btn-electric inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      <span>Explore Windows ISO</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#software"
                      className="btn-glass-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      <span>Explore Software</span>
                    </a>
                  </div>

                  <div
                    className="grid grid-cols-3 gap-6 pt-6 border-t max-w-lg"
                    style={{ borderColor: 'var(--divider)' }}
                  >
                    <div>
                      <p
                        className="font-display text-xl sm:text-2xl font-bold font-mono-tech"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        4 Releases
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        Windows 7 to 11
                      </p>
                    </div>
                    <div>
                      <p
                        className="font-display text-xl sm:text-2xl font-bold font-mono-tech"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        24 Tools
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        Across 6 categories
                      </p>
                    </div>
                    <div>
                      <p
                        className="font-display text-xl sm:text-2xl font-bold font-mono-tech"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        100%
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        Official sources
                      </p>
                    </div>
                  </div>
                </div>

                {/* Futuristic Windows-inspired glass visual */}
                <div className="lg:col-span-6 relative">
                  <div
                    className="hero-aura absolute -inset-6 sm:-inset-10 rounded-full blur-3xl pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(22, 119, 255, 0.34), rgba(0, 212, 255, 0.14) 55%, transparent 78%)',
                    }}
                    aria-hidden="true"
                  />

                  <div className="relative hero-visual-float rounded-2xl overflow-hidden glass-surface p-2 sm:p-2.5">
                    <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#050B18]">
                      <img
                        src={heroWindowsGlass}
                        alt="Futuristic translucent Windows-inspired glass panes glowing with electric blue and cyan lighting"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050B18]/70 via-transparent to-[#1677FF]/10 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* WINDOWS ISO SECTION */}
          <section id="windows-iso" className="scroll-mt-20 py-14 sm:py-20">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div className="max-w-2xl">
                  <p
                    className="text-sm font-medium mb-1.5"
                    style={{ color: 'var(--accent-secondary)' }}
                  >
                    Operating Systems
                  </p>
                  <h2
                    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Windows ISO Resources
                  </h2>
                  <p
                    className="mt-2.5 text-sm sm:text-base leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Click any Windows release to open its complete details, hardware requirements, SHA-256 verification command, and official Microsoft source.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {storedIsos.map((iso) => (
                  <article
                    key={iso.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigateIsoPage(iso.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigateIsoPage(iso.id);
                      }
                    }}
                    aria-label={`Open full ${iso.name} page`}
                    className="glass-surface glass-surface-interactive rounded-2xl p-5 sm:p-6 flex flex-col h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className="w-14 h-14 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'rgba(10, 30, 66, 0.55)',
                            borderColor: 'rgba(0, 212, 255, 0.22)',
                          }}
                        >
                          <WindowsArtwork variant={iso.id} className="w-9 h-9" />
                        </div>
                        <div>
                          <h3
                            className="font-display text-xl sm:text-2xl font-bold tracking-tight"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {iso.name}
                          </h3>
                          <p
                            className="text-xs sm:text-sm mt-0.5 font-mono-tech"
                            style={{ color: 'var(--accent-secondary)' }}
                          >
                            {iso.version} · {iso.build}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p
                      className="mt-4 text-sm leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {iso.description}
                    </p>

                    <div
                      className="mt-4 pt-3.5 border-t grid grid-cols-2 gap-3 text-xs"
                      style={{ borderColor: 'var(--divider)' }}
                    >
                      <div>
                        <p style={{ color: 'var(--text-muted)' }}>Architecture &amp; Size</p>
                        <p
                          className="font-medium mt-0.5 font-mono-tech"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {iso.architecture} · {iso.fileSize}
                        </p>
                      </div>
                      <div>
                        <p style={{ color: 'var(--text-muted)' }}>Support Lifecycle</p>
                        <p
                          className="font-medium mt-0.5"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {iso.supportStatus}
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={iso.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-[#00D4FF]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <span>{iso.sourceLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigateIsoPage(iso.id);
                        }}
                        className="btn-electric inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* SOFTWARE COLLECTION SECTION */}
          <section id="software" className="scroll-mt-24 py-20 sm:py-24">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                <div className="max-w-2xl">
                  <p
                    className="text-sm font-medium mb-2"
                    style={{ color: 'var(--accent-secondary)' }}
                  >
                    Essential Utilities
                  </p>
                  <h2
                    className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Software Collection
                  </h2>
                  <p
                    className="mt-3 text-base leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    A curated directory of clean, trusted applications across six everyday categories — linked strictly to their official publishers.
                  </p>
                </div>

                <div
                  className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full"
                  role="tablist"
                  aria-label="Filter software categories"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeSoftwareFilter === 'all'}
                    onClick={() => setActiveSoftwareFilter('all')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      activeSoftwareFilter === 'all'
                        ? 'bg-[#1677FF] text-white'
                        : 'hover:bg-blue-500/10'
                    }`}
                    style={
                      activeSoftwareFilter === 'all'
                        ? undefined
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    All Categories
                  </button>
                  {SOFTWARE_CATEGORIES.map((cat) => {
                    const active = activeSoftwareFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveSoftwareFilter(cat.id)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#1677FF] text-white'
                            : 'hover:bg-blue-500/10'
                        }`}
                        style={active ? undefined : { color: 'var(--text-secondary)' }}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCategories.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat.id];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="glass-surface glass-surface-interactive rounded-2xl p-6 text-left flex flex-col h-full cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div
                          className="w-12 h-12 rounded-xl border inline-flex items-center justify-center shrink-0 transition-colors group-hover:border-[#00D4FF]/50"
                          style={{
                            backgroundColor: 'var(--code-bg)',
                            borderColor: 'var(--glass-border)',
                            color: 'var(--accent-secondary)',
                          }}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <ArrowUpRight
                          className="w-5 h-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          style={{ color: 'var(--text-muted)' }}
                        />
                      </div>

                      <h3
                        className="font-display text-xl font-bold tracking-tight mt-5"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {cat.name}
                      </h3>

                      <p
                        className="mt-2 text-sm leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {cat.shortDescription}
                      </p>

                      <div
                        className="mt-auto pt-5 border-t text-xs"
                        style={{
                          borderColor: 'var(--divider)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {cat.featuredTools.join(' · ')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SHOP VIRTUAL USB SECTION */}
          <VirtualUsbSection
            products={storedUsbs}
            onOpenStorePage={navigateVirtualUsbStore}
            onSelectProductPage={navigateVirtualUsbProduct}
          />

          {/* TUTORIALS & GUIDES SECTION */}
          <section id="tutorials" className="scroll-mt-24 py-20 sm:py-24">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="max-w-2xl mb-12">
                <p
                  className="text-sm font-medium mb-2"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  Practical Knowledge
                </p>
                <h2
                  className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Tutorials &amp; Guides
                </h2>
                <p
                  className="mt-3 text-base leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Clear, jargon-free walkthroughs covering bootable USB setup, checksum verification, partitioning, and system optimization.
                </p>
              </div>

              {/* Featured lead article */}
              <article
                role="button"
                tabIndex={0}
                onClick={() => setSelectedTutorial(featuredTutorial)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTutorial(featuredTutorial);
                  }
                }}
                className="glass-surface glass-surface-interactive rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch mb-6 cursor-pointer"
              >
                <div className="md:col-span-5 lg:col-span-6 aspect-[16/10] md:aspect-auto relative overflow-hidden bg-[#050B18]">
                  <img
                    src={featuredTutorial.image}
                    alt={featuredTutorial.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-7 lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <p
                      className="text-xs font-medium"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      {featuredTutorial.category} · {featuredTutorial.readTime} · {featuredTutorial.published}
                    </p>
                    <h3
                      className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-snug text-balance"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {featuredTutorial.title}
                    </h3>
                    <p
                      className="text-sm sm:text-[15px] leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {featuredTutorial.excerpt}
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTutorial(featuredTutorial);
                      }}
                      className="btn-electric inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>Read More</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>

              {/* Secondary 4-article grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {secondaryTutorials.map((tut) => (
                  <article
                    key={tut.id}
                    className="glass-surface glass-surface-interactive rounded-2xl overflow-hidden flex flex-col h-full"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#050B18]">
                      <img
                        src={tut.image}
                        alt={tut.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <p
                        className="text-xs font-medium"
                        style={{ color: 'var(--accent-secondary)' }}
                      >
                        {tut.category} · {tut.readTime} · {tut.published}
                      </p>
                      <h3
                        className="font-display text-xl font-bold tracking-tight leading-snug mt-2 text-balance"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {tut.title}
                      </h3>
                      <p
                        className="text-sm leading-relaxed mt-2.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {tut.excerpt}
                      </p>

                      <div className="mt-auto pt-5">
                        <button
                          type="button"
                          onClick={() => setSelectedTutorial(tut)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer transition-colors hover:text-[#00D4FF]"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          <span>Read More</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* ABOUT US SECTION */}
          <section id="about" className="scroll-mt-24 py-20 sm:py-24">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="glass-surface rounded-2xl p-8 sm:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                  <div className="lg:col-span-5">
                    <p
                      className="text-sm font-medium mb-2"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      About Tech WinISO Hub
                    </p>
                    <h2
                      className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Built to keep Windows downloads clean and straightforward
                    </h2>
                    <p
                      className="mt-4 text-base leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Too many download portals bury official installers under confusing ads and repackaged wrappers. Tech WinISO Hub organizes verified publisher links, version details, and plain-language tutorials into a single calm workspace.
                    </p>
                  </div>

                  <div
                    className="lg:col-span-7 divide-y"
                    style={{ borderColor: 'var(--divider)' }}
                  >
                    <div
                      className="py-5 first:pt-0 flex items-start gap-4"
                      style={{ borderColor: 'var(--divider)' }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl border inline-flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          borderColor: 'var(--glass-border)',
                          color: 'var(--accent-secondary)',
                        }}
                      >
                        <Disc3 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3
                          className="text-base font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          01. Official Download Sources
                        </h3>
                        <p
                          className="text-sm mt-1 leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Every Windows image and recommended software entry directs you straight to Microsoft or the original vendor’s official website.
                        </p>
                      </div>
                    </div>

                    <div
                      className="py-5 flex items-start gap-4"
                      style={{ borderColor: 'var(--divider)' }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl border inline-flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          borderColor: 'var(--glass-border)',
                          color: 'var(--accent-secondary)',
                        }}
                      >
                        <Lock className="w-5 h-5" />
                      </div>
                      <div>
                        <h3
                          className="text-base font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          02. Integrity &amp; Lifecycle Clarity
                        </h3>
                        <p
                          className="text-sm mt-1 leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          We surface exact SHA-256 verification commands alongside honest end-of-support notices for legacy editions like Windows 7 and 8.1.
                        </p>
                      </div>
                    </div>

                    <div
                      className="py-5 last:pb-0 flex items-start gap-4"
                      style={{ borderColor: 'var(--divider)' }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl border inline-flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          borderColor: 'var(--glass-border)',
                          color: 'var(--accent-secondary)',
                        }}
                      >
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <h3
                          className="text-base font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          03. Practical Step-by-Step Guides
                        </h3>
                        <p
                          className="text-sm mt-1 leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          From creating a UEFI bootable USB to planning dual-boot SSD partitions, every article focuses on clean, reversible workflows.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ ACCORDION SECTION */}
          <FaqSection items={storedFaqs} />

          {/* CONTACT SECTION */}
          <ContactSection />
            </>
          )}
        </main>

        {/* FOOTER */}
        <footer
          className="border-t pt-16 pb-10 mt-8"
          style={{
            borderColor: 'var(--divider)',
            backgroundColor: 'var(--nav-bg)',
          }}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b" style={{ borderColor: 'var(--divider)' }}>
              <div className="lg:col-span-4 space-y-4">
                <a
                  href="#home"
                  className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <BrandLogoMark className="w-7 h-7" />
                  <span>Tech WinISO Hub</span>
                </a>
                <p
                  className="text-sm font-medium"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  Technology Made Simple.
                </p>
                <p
                  className="text-sm leading-relaxed max-w-xs"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  An independent resource directory for official Windows ISO references, trusted software, and modern PC guides.
                </p>
                <div className="flex items-center gap-2.5 pt-1">
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors hover:border-[#00D4FF]/50 hover:text-[#00D4FF]"
                    style={{
                      borderColor: 'var(--glass-border)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                    </svg>
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors hover:border-[#00D4FF]/50 hover:text-[#00D4FF]"
                    style={{
                      borderColor: 'var(--glass-border)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                    </svg>
                  </a>
                  <a
                    href="#contact"
                    aria-label="Community Contact"
                    className="w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors hover:border-[#00D4FF]/50 hover:text-[#00D4FF]"
                    style={{
                      borderColor: 'var(--glass-border)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </a>
                  <a
                    href="mailto:hello@techwinisohub.com"
                    aria-label="Email Tech WinISO Hub"
                    className="w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors hover:border-[#00D4FF]/50 hover:text-[#00D4FF]"
                    style={{
                      borderColor: 'var(--glass-border)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Quick Links
                </h3>
                <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome()}
                      className="hover:text-[#00D4FF] transition-colors cursor-pointer"
                    >
                      Home
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome('windows-iso')}
                      className="hover:text-[#00D4FF] transition-colors cursor-pointer"
                    >
                      Windows ISO
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome('software')}
                      className="hover:text-[#00D4FF] transition-colors cursor-pointer"
                    >
                      Software
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={navigateVirtualUsbStore}
                      className="hover:text-[#00D4FF] transition-colors cursor-pointer"
                    >
                      Virtual USB
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome('tutorials')}
                      className="hover:text-[#00D4FF] transition-colors cursor-pointer"
                    >
                      Tutorials
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateHome('faq')}
                      className="hover:text-[#00D4FF] transition-colors cursor-pointer"
                    >
                      FAQ
                    </button>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-3 space-y-3">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Useful Resources
                </h3>
                <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <li>
                    <a
                      href="https://www.microsoft.com/software-download/windows11"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#00D4FF] transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5 opacity-75" />
                      <span>Microsoft Windows 11</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.microsoft.com/software-download/windows10"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#00D4FF] transition-colors"
                    >
                      <HardDrive className="w-3.5 h-3.5 opacity-75" />
                      <span>Microsoft Windows 10</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://rufus.ie/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#00D4FF] transition-colors"
                    >
                      <Wrench className="w-3.5 h-3.5 opacity-75" />
                      <span>Rufus USB Tool</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://learn.microsoft.com/en-us/lifecycle/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#00D4FF] transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 opacity-75" />
                      <span>Microsoft Lifecycle Docs</span>
                    </a>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-3 space-y-3">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Legal &amp; Support
                </h3>
                <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <li>
                    <button
                      type="button"
                      onClick={() => setLegalTopic('privacy')}
                      className="hover:text-[#00D4FF] transition-colors cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setLegalTopic('disclaimer')}
                      className="hover:text-[#00D4FF] transition-colors cursor-pointer"
                    >
                      Disclaimer
                    </button>
                  </li>
                  <li>
                    <a href="#about" className="hover:text-[#00D4FF] transition-colors">
                      About Us
                    </a>
                  </li>
                  <li>
                    <a href="#contact" className="hover:text-[#00D4FF] transition-colors">
                      Contact Us
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
              <p>© 2026 Tech WinISO Hub. All rights reserved.</p>
              <p>Independent technology resource · Not affiliated with Microsoft Corporation.</p>
            </div>
          </div>
        </footer>
      </div>

      {/* Interactive Modals */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        windowsIsos={storedIsos}
        virtualUsbs={storedUsbs}
        tutorials={storedTutorials}
        onSelectIso={(iso) => navigateIsoPage(iso.id)}
        onSelectUsb={(usbId) => navigateVirtualUsbProduct(usbId)}
        onSelectCategory={setSelectedCategory}
        onSelectTutorial={setSelectedTutorial}
      />
      <SoftwareCategoryModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
      />
      <TutorialModal
        tutorial={selectedTutorial}
        onClose={() => setSelectedTutorial(null)}
      />
      <LegalModal topic={legalTopic} onClose={() => setLegalTopic(null)} />
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onGoToSignIn={navigateLogin}
        onOpenMyOrders={() => setMyOrdersOpen(true)}
      />
      <MyOrdersModal
        isOpen={myOrdersOpen}
        onClose={() => setMyOrdersOpen(false)}
        onGoToSignIn={navigateLogin}
      />
    </div>
  );
}
