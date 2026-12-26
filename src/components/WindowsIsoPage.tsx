import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  HardDrive,
  ShieldCheck,
} from 'lucide-react';
import { WINDOWS_ISOS, type WindowsIsoItem } from '../data/catalog';
import { WindowsArtwork } from './WindowsArtwork';

export type DynamicWindowsIso = Omit<WindowsIsoItem, 'id'> & { id: string };

interface WindowsIsoPageProps {
  iso: DynamicWindowsIso;
  allIsos?: DynamicWindowsIso[];
  onNavigateHome: () => void;
  onNavigateIso: (isoId: string) => void;
  onNavigateVirtualUsb: () => void;
}

export function WindowsIsoPage({
  iso,
  allIsos = WINDOWS_ISOS,
  onNavigateHome,
  onNavigateIso,
  onNavigateVirtualUsb,
}: WindowsIsoPageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(iso.verifyCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const otherIsos = allIsos.filter((item) => item.id !== iso.id);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer transition-colors hover:text-[#00D4FF]"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Windows ISO / <span style={{ color: 'var(--text-primary)' }}>{iso.name}</span>
        </div>
      </div>

      {/* Main full-page ISO header card */}
      <div className="glass-surface rounded-2xl p-6 sm:p-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div
              className="w-20 h-20 rounded-2xl border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'rgba(10, 30, 66, 0.58)',
                borderColor: 'rgba(0, 212, 255, 0.28)',
              }}
            >
              <WindowsArtwork variant={iso.id} className="w-12 h-12" />
            </div>
            <div>
              <p
                className="text-xs sm:text-sm font-medium font-mono-tech"
                style={{ color: 'var(--accent-secondary)' }}
              >
                {iso.version} · {iso.build} · {iso.supportStatus}
              </p>
              <h1
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1"
                style={{ color: 'var(--text-primary)' }}
              >
                {iso.name}
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                {iso.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onNavigateVirtualUsb}
              className="btn-glass-secondary inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <HardDrive className="w-4 h-4" />
              <span>Virtual USB Store</span>
            </button>
            <a
              href={iso.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-electric inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold whitespace-nowrap"
            >
              <span>{iso.sourceLabel}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        <p
          className="text-base sm:text-lg leading-relaxed max-w-3xl"
          style={{ color: 'var(--text-secondary)' }}
        >
          {iso.description}
        </p>

        {/* Key Specs Row */}
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-y"
          style={{ borderColor: 'var(--divider)' }}
        >
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Release Date
            </p>
            <p
              className="text-base font-bold font-mono-tech mt-1"
              style={{ color: 'var(--text-primary)' }}
            >
              {iso.releaseDate}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Approx. Image Size
            </p>
            <p
              className="text-base font-bold font-mono-tech mt-1"
              style={{ color: 'var(--text-primary)' }}
            >
              {iso.fileSize}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Build Identifier
            </p>
            <p
              className="text-base font-bold font-mono-tech mt-1"
              style={{ color: 'var(--text-primary)' }}
            >
              {iso.build}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Architecture
            </p>
            <p
              className="text-base font-bold mt-1"
              style={{ color: 'var(--text-primary)' }}
            >
              {iso.architecture}
            </p>
          </div>
        </div>

        {/* Editions + System Requirements */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2
                className="font-display text-lg font-bold mb-3"
                style={{ color: 'var(--text-primary)' }}
              >
                Included Editions
              </h2>
              <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {iso.editions.map((edition) => (
                  <li key={edition} className="flex items-center gap-2.5">
                    <Check
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--accent-secondary)' }}
                    />
                    <span>{edition}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="rounded-xl p-5 border space-y-2"
              style={{
                backgroundColor: 'var(--code-bg)',
                borderColor: 'var(--glass-border)',
              }}
            >
              <h3
                className="text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Official Source &amp; Lifecycle Note
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {iso.notes}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2
                className="font-display text-lg font-bold mb-3"
                style={{ color: 'var(--text-primary)' }}
              >
                Minimum System Requirements
              </h2>
              <dl
                className="divide-y border rounded-xl overflow-hidden"
                style={{ borderColor: 'var(--divider)' }}
              >
                {iso.requirements.map((req) => (
                  <div
                    key={req.label}
                    className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                    style={{ borderColor: 'var(--divider)' }}
                  >
                    <dt
                      className="text-sm font-medium shrink-0"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {req.label}
                    </dt>
                    <dd
                      className="text-sm font-medium sm:text-right"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {req.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="space-y-2.5">
              <h2
                className="font-display text-base font-bold flex items-center gap-2"
                style={{ color: 'var(--text-primary)' }}
              >
                <ShieldCheck
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'var(--accent-secondary)' }}
                />
                <span>Verify SHA-256 Checksum in PowerShell</span>
              </h2>
              <div
                className="flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 border"
                style={{
                  backgroundColor: 'var(--code-bg)',
                  borderColor: 'var(--glass-border)',
                }}
              >
                <code
                  className="font-mono-tech text-xs sm:text-[13px] overflow-x-auto whitespace-nowrap"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {iso.verifyCommand}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors hover:bg-blue-500/15"
                  style={{ color: 'var(--accent-secondary)' }}
                  aria-label="Copy SHA-256 command"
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
            </div>
          </div>
        </div>
      </div>

      {/* Other Windows Releases */}
      <div className="space-y-4">
        <h2
          className="font-display text-xl font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          Other Windows ISO Releases
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {otherIsos.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateIso(item.id)}
              className="glass-surface glass-surface-interactive rounded-2xl p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'rgba(10, 30, 66, 0.55)',
                    borderColor: 'rgba(0, 212, 255, 0.22)',
                  }}
                >
                  <WindowsArtwork variant={item.id} className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <p
                    className="font-display text-base font-bold truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.name}
                  </p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                    {item.version}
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
    </div>
  );
}
