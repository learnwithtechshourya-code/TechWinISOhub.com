import { useEffect, useRef, useState } from 'react';
import {
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogoMark } from './WindowsArtwork';

export type ActivePageKey = 'home' | 'virtual-usb' | 'windows-iso' | 'login' | 'admin';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  bagCount: number;
  onOpenBag: () => void;
  activePage: ActivePageKey;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateVirtualUsb: () => void;
  onNavigateLogin: () => void;
  onNavigateAdmin: () => void;
  onOpenMyOrders: () => void;
}

interface NavLinkItem {
  label: string;
  sectionId?: string;
  page?: 'home' | 'virtual-usb';
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', page: 'home' },
  { label: 'Windows ISO', sectionId: 'windows-iso' },
  { label: 'Software', sectionId: 'software' },
  { label: 'Virtual USB', page: 'virtual-usb' },
  { label: 'Tutorials', sectionId: 'tutorials' },
  { label: 'FAQ', sectionId: 'faq' },
  { label: 'Contact', sectionId: 'contact' },
];

export function Navbar({
  theme,
  onToggleTheme,
  onOpenSearch,
  bagCount,
  onOpenBag,
  activePage,
  onNavigateHome,
  onNavigateVirtualUsb,
  onNavigateLogin,
  onNavigateAdmin,
  onOpenMyOrders,
}: NavbarProps) {
  const { user, isAdmin, signOutUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!accountOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [accountOpen]);

  const handleNavClick = (item: NavLinkItem) => {
    setMobileOpen(false);
    if (item.page === 'virtual-usb') {
      onNavigateVirtualUsb();
    } else if (item.page === 'home') {
      onNavigateHome();
    } else if (item.sectionId) {
      onNavigateHome(item.sectionId);
    }
  };

  const isHighlighted = (item: NavLinkItem) => {
    if (item.page === 'virtual-usb' && activePage === 'virtual-usb') return true;
    if (item.sectionId === 'windows-iso' && activePage === 'windows-iso') return true;
    if (item.page === 'home' && activePage === 'home') return true;
    return false;
  };

  return (
    <header
      className={`sticky top-0 z-40 glass-navbar transition-shadow duration-200 ${
        scrolled ? 'shadow-lg shadow-blue-950/15' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onNavigateHome();
          }}
          className="inline-flex items-center gap-2.5 font-display text-[17px] font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
          style={{ color: 'var(--text-primary)' }}
        >
          <BrandLogoMark className="w-7 h-7 shrink-0" />
          <span>Tech WinISO Hub</span>
        </button>

        <nav
          className="hidden lg:flex items-center gap-5"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => {
            const active = isHighlighted(link);
            return (
              <button
                key={link.label}
                type="button"
                onClick={() => handleNavClick(link)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#00D4FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md px-1 py-0.5 ${
                  active ? 'text-[#00D4FF]' : ''
                }`}
                style={active ? undefined : { color: 'var(--text-secondary)' }}
              >
                {link.label}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={onNavigateAdmin}
              className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#00D4FF] rounded-md px-1 py-0.5 ${
                activePage === 'admin' ? 'text-[#00D4FF]' : ''
              }`}
              style={activePage === 'admin' ? undefined : { color: 'var(--accent-secondary)' }}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin</span>
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl border cursor-pointer transition-colors hover:border-[#00D4FF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            style={{
              backgroundColor: 'var(--glass-bg)',
              borderColor: 'var(--glass-border)',
              color: 'var(--text-primary)',
            }}
            aria-label="Search site"
            title="Search (Ctrl+K)"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            className="relative w-10 h-10 inline-flex items-center justify-center rounded-xl border cursor-pointer transition-colors hover:border-[#00D4FF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            style={{
              backgroundColor: 'var(--glass-bg)',
              borderColor: 'var(--glass-border)',
              color: 'var(--text-primary)',
            }}
            aria-label={`Open Virtual USB bag (${bagCount} items)`}
            title="Virtual USB Bag"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {bagCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#1677FF] text-white text-[11px] font-bold font-mono-tech inline-flex items-center justify-center leading-none shadow-md">
                {bagCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl border cursor-pointer transition-colors hover:border-[#00D4FF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            style={{
              backgroundColor: 'var(--glass-bg)',
              borderColor: 'var(--glass-border)',
              color: 'var(--text-primary)',
            }}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px]" />
            ) : (
              <Moon className="w-[18px] h-[18px]" />
            )}
          </button>

          {user ? (
            <div ref={accountRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((p) => !p)}
                className="h-10 px-2.5 inline-flex items-center gap-2 rounded-xl border cursor-pointer transition-colors hover:border-[#00D4FF]/50"
                style={{
                  backgroundColor: 'var(--glass-bg)',
                  borderColor: 'var(--glass-border)',
                  color: 'var(--text-primary)',
                }}
                aria-label="Open account menu"
                aria-expanded={accountOpen}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-[#1677FF]/25 text-[#00D4FF] text-xs font-bold inline-flex items-center justify-center">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="text-xs font-semibold max-w-[96px] truncate hidden md:inline">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
              </button>

              {accountOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 glass-modal rounded-2xl border p-2 shadow-2xl z-50"
                  style={{ borderColor: 'var(--glass-border)' }}
                >
                  <div className="px-3 py-2.5 border-b mb-1" style={{ borderColor: 'var(--divider)' }}>
                    <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {user.displayName || 'Member'}
                    </p>
                    <p className="text-[11px] font-mono-tech truncate" style={{ color: 'var(--text-muted)' }}>
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onNavigateLogin();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer hover:bg-blue-500/10"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <User className="w-4 h-4" />
                    <span>Account Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onOpenMyOrders();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer hover:bg-blue-500/10"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <Package className="w-4 h-4" />
                    <span>My Orders</span>
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onNavigateAdmin();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer hover:bg-blue-500/15"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </button>
                  )}
                  <div className="my-1 border-t" style={{ borderColor: 'var(--divider)' }} />
                  <button
                    type="button"
                    onClick={async () => {
                      setAccountOpen(false);
                      await signOutUser();
                      onNavigateHome();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer hover:bg-red-500/10 text-red-400"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onNavigateLogin}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl btn-electric text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-xl border cursor-pointer transition-colors hover:border-[#00D4FF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            style={{
              backgroundColor: 'var(--glass-bg)',
              borderColor: 'var(--glass-border)',
              color: 'var(--text-primary)',
            }}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-[18px] h-[18px]" />
            ) : (
              <Menu className="w-[18px] h-[18px]" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="lg:hidden border-t px-5 py-3"
          style={{
            backgroundColor: 'var(--glass-bg-strong)',
            borderColor: 'var(--divider)',
          }}
        >
          <nav className="flex flex-col gap-0.5" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => {
              const active = isHighlighted(link);
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => handleNavClick(link)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-medium text-left cursor-pointer transition-colors hover:bg-blue-500/10 ${
                    active ? 'text-[#00D4FF] bg-blue-500/10' : ''
                  }`}
                  style={active ? undefined : { color: 'var(--text-primary)' }}
                >
                  {link.label}
                </button>
              );
            })}
            <div className="my-1.5 border-t" style={{ borderColor: 'var(--divider)' }} />
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigateLogin();
                  }}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-left cursor-pointer hover:bg-blue-500/10"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Account ({user.displayName || user.email})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenMyOrders();
                  }}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-left cursor-pointer hover:bg-blue-500/10"
                  style={{ color: 'var(--text-primary)' }}
                >
                  My Orders
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigateAdmin();
                    }}
                    className="px-3 py-2.5 rounded-xl text-sm font-semibold text-left cursor-pointer hover:bg-blue-500/15"
                    style={{ color: 'var(--accent-secondary)' }}
                  >
                    Admin Panel
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await signOutUser();
                    onNavigateHome();
                  }}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-left cursor-pointer text-red-400 hover:bg-red-500/10"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateLogin();
                }}
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-left cursor-pointer"
                style={{ color: 'var(--accent-secondary)' }}
              >
                Sign In / Create Account
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
