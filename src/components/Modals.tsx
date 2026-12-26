import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  HardDrive,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  SOFTWARE_CATEGORIES,
  TUTORIALS,
  VIRTUAL_USBS,
  WINDOWS_ISOS,
  type SoftwareCategory,
  type TutorialItem,
  type VirtualUsbProduct,
  type WindowsIsoItem,
} from '../data/catalog';
import { WindowsArtwork } from './WindowsArtwork';

type SearchableIso = Omit<WindowsIsoItem, 'id'> & { id: string };

function useModalEffects(isOpen: boolean, onClose: () => void) {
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
}

function CopySnippet({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 border"
      style={{
        backgroundColor: 'var(--code-bg)',
        borderColor: 'var(--glass-border)',
      }}
    >
      <code
        className="font-mono-tech text-xs sm:text-[13px] overflow-x-auto whitespace-nowrap"
        style={{ color: 'var(--text-primary)' }}
      >
        {code}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors hover:bg-blue-500/15"
        style={{ color: 'var(--accent-secondary)' }}
        aria-label="Copy command"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  windowsIsos?: SearchableIso[];
  virtualUsbs?: VirtualUsbProduct[];
  tutorials?: TutorialItem[];
  onSelectIso: (iso: SearchableIso) => void;
  onSelectUsb: (usbId: string) => void;
  onSelectCategory: (category: SoftwareCategory) => void;
  onSelectTutorial: (tutorial: TutorialItem) => void;
}

export function SearchModal({
  isOpen,
  onClose,
  windowsIsos = WINDOWS_ISOS,
  virtualUsbs = VIRTUAL_USBS,
  tutorials = TUTORIALS,
  onSelectIso,
  onSelectUsb,
  onSelectCategory,
  onSelectTutorial,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useModalEffects(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (text: string) => !q || text.toLowerCase().includes(q);

    const isos = windowsIsos.filter(
      (item) =>
        match(item.name) ||
        match(item.version) ||
        match(item.build) ||
        match(item.description)
    );

    const categories = SOFTWARE_CATEGORIES.filter(
      (cat) =>
        match(cat.name) ||
        match(cat.shortDescription) ||
        cat.apps.some((app) => match(app.name) || match(app.description))
    );

    const matchedTutorials = tutorials.filter(
      (tut) =>
        match(tut.title) ||
        match(tut.excerpt) ||
        match(tut.category)
    );

    const usbs = virtualUsbs.filter(
      (usb) =>
        match(usb.name) ||
        match(usb.subtitle) ||
        match(usb.description)
    );

    return { isos, categories, tutorials: matchedTutorials, usbs };
  }, [query, windowsIsos, virtualUsbs, tutorials]);

  if (!isOpen) return null;

  const totalCount =
    results.isos.length +
    results.categories.length +
    results.tutorials.length +
    results.usbs.length;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[8vh] px-4 pb-6 bg-slate-950/72 backdrop-blur-md animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search Tech WinISO Hub"
    >
      <div
        className="w-full max-w-2xl rounded-2xl glass-modal overflow-hidden animate-modal-panel flex flex-col max-h-[82dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="shrink-0 flex items-center gap-3 px-5 py-4 border-b"
          style={{ borderColor: 'var(--divider)' }}
        >
          <Search
            className="w-5 h-5 shrink-0"
            style={{ color: 'var(--accent-secondary)' }}
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Windows ISO, Virtual USB, software, or tutorials..."
            className="w-full bg-transparent text-base outline-none placeholder:opacity-60"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg transition-colors cursor-pointer hover:bg-blue-500/10"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-6">
          {totalCount === 0 ? (
            <div className="py-10 text-center">
              <p className="text-base font-medium" style={{ color: 'var(--text-primary)' }}>
                No results for &ldquo;{query}&rdquo;
              </p>
              <p className="text-sm mt-1.5" style={{ color: 'var(--text-muted)' }}>
                Try searching for Windows 11, Virtual USB, Rufus, Bitwarden, or SHA-256.
              </p>
            </div>
          ) : (
            <>
              {results.isos.length > 0 && (
                <div>
                  <h3
                    className="text-xs font-semibold mb-2.5 px-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Windows ISO ({results.isos.length})
                  </h3>
                  <div className="space-y-1">
                    {results.isos.map((iso) => (
                      <button
                        key={iso.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectIso(iso);
                        }}
                        className="w-full flex items-center justify-between gap-4 px-3 py-2.5 rounded-xl text-left cursor-pointer transition-colors hover:bg-blue-500/10"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <WindowsArtwork variant={iso.id} className="w-8 h-8 shrink-0" />
                          <div className="min-w-0">
                            <p
                              className="text-sm font-semibold truncate"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {iso.name}
                            </p>
                            <p
                              className="text-xs truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {iso.version} · {iso.build} · {iso.architecture}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--accent-secondary)' }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.usbs.length > 0 && (
                <div>
                  <h3
                    className="text-xs font-semibold mb-2.5 px-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Virtual USB Kits ({results.usbs.length})
                  </h3>
                  <div className="space-y-1">
                    {results.usbs.map((usb) => (
                      <button
                        key={usb.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectUsb(usb.id);
                        }}
                        className="w-full flex items-center justify-between gap-4 px-3 py-2.5 rounded-xl text-left cursor-pointer transition-colors hover:bg-blue-500/10"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-8 h-8 rounded-lg border inline-flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: 'var(--code-bg)',
                              borderColor: 'var(--glass-border)',
                              color: 'var(--accent-secondary)',
                            }}
                          >
                            <HardDrive className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p
                              className="text-sm font-semibold truncate"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {usb.name}
                            </p>
                            <p
                              className="text-xs truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {usb.subtitle} · From ₹{usb.variants[0].price}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--accent-secondary)' }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.categories.length > 0 && (
                <div>
                  <h3
                    className="text-xs font-semibold mb-2.5 px-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Software Collection ({results.categories.length})
                  </h3>
                  <div className="space-y-1">
                    {results.categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectCategory(cat);
                        }}
                        className="w-full flex items-center justify-between gap-4 px-3 py-2.5 rounded-xl text-left cursor-pointer transition-colors hover:bg-blue-500/10"
                      >
                        <div className="min-w-0">
                          <p
                            className="text-sm font-semibold truncate"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {cat.name}
                          </p>
                          <p
                            className="text-xs truncate"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {cat.featuredTools.join(' · ')}
                          </p>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--accent-secondary)' }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.tutorials.length > 0 && (
                <div>
                  <h3
                    className="text-xs font-semibold mb-2.5 px-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Tutorials &amp; Guides ({results.tutorials.length})
                  </h3>
                  <div className="space-y-1">
                    {results.tutorials.map((tut) => (
                      <button
                        key={tut.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectTutorial(tut);
                        }}
                        className="w-full flex items-center justify-between gap-4 px-3 py-2.5 rounded-xl text-left cursor-pointer transition-colors hover:bg-blue-500/10"
                      >
                        <div className="min-w-0">
                          <p
                            className="text-sm font-semibold truncate"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {tut.title}
                          </p>
                          <p
                            className="text-xs truncate"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {tut.category} · {tut.readTime} · {tut.published}
                          </p>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--accent-secondary)' }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

interface IsoDetailModalProps {
  iso: WindowsIsoItem | null;
  onClose: () => void;
}

export function IsoDetailModal({ iso, onClose }: IsoDetailModalProps) {
  useModalEffects(Boolean(iso), onClose);
  if (!iso) return null;

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center p-3 sm:p-5 bg-[#030712]/82 backdrop-blur-md animate-modal-backdrop"
      style={{ zIndex: 9999 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${iso.name} full details`}
    >
      <div
        className="w-full max-w-3xl rounded-2xl glass-modal overflow-hidden animate-modal-panel max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="shrink-0 flex items-start justify-between gap-4 px-5 py-4 sm:px-7 sm:py-5 border-b"
          style={{ borderColor: 'var(--divider)' }}
        >
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border inline-flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--code-bg)',
                borderColor: 'var(--glass-border)',
              }}
            >
              <WindowsArtwork variant={iso.id} className="w-9 h-9 sm:w-10 sm:h-10" />
            </div>
            <div className="min-w-0">
              <h2
                className="font-display text-xl sm:text-2xl font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {iso.name} — Full ISO Details
              </h2>
              <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--accent-secondary)' }}>
                {iso.version} · {iso.build} · {iso.supportStatus}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg shrink-0 cursor-pointer transition-colors hover:bg-blue-500/10"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6 space-y-6">
          <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {iso.description}
          </p>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y"
            style={{ borderColor: 'var(--divider)' }}
          >
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Release Date</p>
              <p className="text-sm font-semibold font-mono-tech mt-1" style={{ color: 'var(--text-primary)' }}>
                {iso.releaseDate}
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Image Size</p>
              <p className="text-sm font-semibold font-mono-tech mt-1" style={{ color: 'var(--text-primary)' }}>
                {iso.fileSize}
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Build Number</p>
              <p className="text-sm font-semibold font-mono-tech mt-1" style={{ color: 'var(--text-primary)' }}>
                {iso.build}
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Architecture</p>
              <p className="text-sm font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
                {iso.architecture}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2.5" style={{ color: 'var(--text-primary)' }}>
              Included Editions
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {iso.editions.join('  ·  ')}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2.5" style={{ color: 'var(--text-primary)' }}>
              Minimum System Requirements
            </h3>
            <dl className="divide-y border rounded-xl overflow-hidden" style={{ borderColor: 'var(--divider)' }}>
              {iso.requirements.map((req) => (
                <div
                  key={req.label}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                  style={{ borderColor: 'var(--divider)' }}
                >
                  <dt className="text-sm font-medium shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {req.label}
                  </dt>
                  <dd className="text-sm font-medium sm:text-right" style={{ color: 'var(--text-primary)' }}>
                    {req.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
              Verify SHA-256 Checksum in PowerShell
            </h3>
            <CopySnippet code={iso.verifyCommand} />
          </div>

          <div
            className="rounded-xl p-4 border"
            style={{
              backgroundColor: 'var(--code-bg)',
              borderColor: 'var(--glass-border)',
            }}
          >
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                Source Note:{' '}
              </span>
              {iso.notes}
            </p>
          </div>
        </div>

        <div
          className="shrink-0 px-5 py-4 sm:px-7 border-t flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
          style={{ borderColor: 'var(--divider)' }}
        >
          <a
            href="#virtual-usb"
            onClick={onClose}
            className="btn-glass-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <HardDrive className="w-4 h-4" />
            <span>Shop Virtual USB</span>
          </a>
          <a
            href={iso.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-electric inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <span>Open {iso.sourceLabel}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface SoftwareCategoryModalProps {
  category: SoftwareCategory | null;
  onClose: () => void;
}

export function SoftwareCategoryModal({
  category,
  onClose,
}: SoftwareCategoryModalProps) {
  useModalEffects(Boolean(category), onClose);
  if (!category) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/76 backdrop-blur-md animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${category.name} software recommendations`}
    >
      <div
        className="w-full max-w-2xl rounded-2xl glass-modal overflow-hidden animate-modal-panel max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="shrink-0 flex items-start justify-between gap-4 p-6 border-b"
          style={{ borderColor: 'var(--divider)' }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--accent-secondary)' }}>
              Software Collection
            </p>
            <h2
              className="font-display text-2xl font-bold tracking-tight mt-1"
              style={{ color: 'var(--text-primary)' }}
            >
              {category.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg cursor-pointer transition-colors hover:bg-blue-500/10"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-5">
          <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {category.longDescription}
          </p>

          <div className="divide-y" style={{ borderColor: 'var(--divider)' }}>
            {category.apps.map((app) => (
              <div
                key={app.name}
                className="py-4 first:pt-2 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                style={{ borderColor: 'var(--divider)' }}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {app.name}
                    </h3>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      · {app.license} · {app.platform}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {app.description}
                  </p>
                </div>
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass-secondary inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Official Site</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface TutorialModalProps {
  tutorial: TutorialItem | null;
  onClose: () => void;
}

export function TutorialModal({ tutorial, onClose }: TutorialModalProps) {
  useModalEffects(Boolean(tutorial), onClose);
  if (!tutorial) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/76 backdrop-blur-md animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={tutorial.title}
    >
      <div
        className="w-full max-w-3xl rounded-2xl glass-modal overflow-hidden animate-modal-panel max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[21/9] w-full shrink-0 overflow-hidden bg-slate-900">
          <img
            src={tutorial.image}
            alt={tutorial.imageAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050B18] via-[#050B18]/45 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-950/65 text-white border border-white/15 backdrop-blur-md cursor-pointer transition-colors hover:bg-slate-900/90"
            aria-label="Close tutorial"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <p className="text-xs font-medium text-cyan-300">
              {tutorial.category} · {tutorial.readTime} · {tutorial.published}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight mt-1 text-balance">
              {tutorial.title}
            </h2>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 sm:p-7 space-y-6">
          <p className="text-[15.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {tutorial.intro}
          </p>

          <div className="space-y-5">
            {tutorial.steps.map((step) => (
              <div key={step.title} className="space-y-2.5">
                <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {step.title}
                </h3>
                <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {step.body}
                </p>
                {step.command && <CopySnippet code={step.command} />}
              </div>
            ))}
          </div>

          <div
            className="rounded-xl p-4 border"
            style={{
              backgroundColor: 'var(--code-bg)',
              borderColor: 'var(--glass-border)',
            }}
          >
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              <span className="font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                Practical Tip:{' '}
              </span>
              {tutorial.tip}
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export type LegalTopic = 'privacy' | 'disclaimer' | null;

interface LegalModalProps {
  topic: LegalTopic;
  onClose: () => void;
}

export function LegalModal({ topic, onClose }: LegalModalProps) {
  useModalEffects(Boolean(topic), onClose);
  if (!topic) return null;

  const isPrivacy = topic === 'privacy';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/76 backdrop-blur-md animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isPrivacy ? 'Privacy Policy' : 'Disclaimer'}
    >
      <div
        className="w-full max-w-xl rounded-2xl glass-modal overflow-hidden animate-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between gap-4 p-6 border-b"
          style={{ borderColor: 'var(--divider)' }}
        >
          <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {isPrivacy ? 'Privacy Policy' : 'Disclaimer'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg cursor-pointer transition-colors hover:bg-blue-500/10"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {isPrivacy ? (
            <>
              <p>
                Tech WinISO Hub respects your privacy. We do not sell personal data, inject invasive tracking cookies, or require accounts to browse our guides and official software directory.
              </p>
              <p>
                Theme preferences (dark or light mode) are stored solely inside your browser’s local storage so your visual preference stays consistent between visits.
              </p>
              <p>
                When you click external links to Microsoft or third-party software publishers, their respective privacy policies apply. Messages sent through our Contact form are handled strictly to respond to your inquiry.
              </p>
            </>
          ) : (
            <>
              <p>
                Tech WinISO Hub is an independent educational and technology reference portal. We are not affiliated with, endorsed by, or sponsored by Microsoft Corporation.
              </p>
              <p>
                Windows, Windows 11, Windows 10, Windows 8.1, and Windows 7 are trademarks of Microsoft Corporation. Tech WinISO Hub does not host or redistribute copyrighted operating system binaries or license keys.
              </p>
              <p>
                All ISO references point directly to official Microsoft download portals or lifecycle documentation. Always verify SHA-256 checksums and own a valid license before installing any operating system.
              </p>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
