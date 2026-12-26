import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Plus, Trash2, X } from 'lucide-react';
import { MEDIA_PRESETS } from '../lib/mediaPresets';
import type { FaqCategory, VirtualUsbVariant } from '../data/catalog';
import {
  formatFirestoreDate,
  type ContactMessageRecord,
  type MessageStatus,
  type OrderRecord,
  type OrderStatus,
  type StoredFaqItem,
  type StoredTutorial,
  type StoredVirtualUsb,
  type StoredWindowsIso,
} from '../lib/firestoreCatalog';
import { isValidHttpsUrl, slugifyId } from '../lib/validation';

function EditorShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] glass-modal rounded-2xl flex flex-col overflow-hidden border"
        style={{ borderColor: 'var(--divider)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="shrink-0 px-6 py-4 border-b flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--divider)' }}
        >
          <div>
            <h3
              className="font-display text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg cursor-pointer hover:bg-blue-500/10"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[#00D4FF]';
const inputStyle = {
  backgroundColor: 'var(--input-bg)',
  borderColor: 'var(--glass-border)',
  color: 'var(--text-primary)',
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          {label}
        </label>
        {hint && (
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function ConfirmDeleteModal({
  label,
  busy,
  onConfirm,
  onClose,
}: {
  label: string;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <EditorShell title="Confirm Delete" onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to permanently delete{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{label}</strong>? This action cannot be undone.
          </p>
        </div>
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-glass-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-500 text-white cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </div>
    </EditorShell>
  );
}

export function VirtualUsbEditorModal({
  initial,
  isNew,
  busy,
  onSave,
  onClose,
}: {
  initial: StoredVirtualUsb | null;
  isNew: boolean;
  busy: boolean;
  onSave: (data: Omit<StoredVirtualUsb, 'image' | 'inFirestore'>) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [id, setId] = useState(initial?.id ?? '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? '');
  const [format, setFormat] = useState(initial?.format ?? 'Digital Toolkit (Preset Pack)');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [rawImage, setRawImage] = useState(initial?.rawImage ?? 'preset:win11-boot');
  const [imageAlt, setImageAlt] = useState(initial?.imageAlt ?? '');
  const [includesText, setIncludesText] = useState((initial?.includes ?? ['']).join('\n'));
  const [variants, setVariants] = useState<VirtualUsbVariant[]>(
    initial?.variants?.length ? initial.variants : [{ id: '32gb', label: '32 GB Layout', price: 19 }]
  );
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 10);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const finalId = isNew ? slugifyId(id || name, 64) : initial!.id;
    const includes = includesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!name.trim() || !subtitle.trim() || !description.trim()) {
      setError('Name, subtitle, and description are required.');
      return;
    }
    if (includes.length === 0) {
      setError('Add at least one included item.');
      return;
    }
    const cleanVariants = variants
      .filter((v) => v.label.trim() && Number(v.price) > 0)
      .map((v) => ({
        id: slugifyId(v.id || v.label, 32),
        label: v.label.trim(),
        price: Number(v.price),
      }));
    if (cleanVariants.length === 0) {
      setError('Add at least one layout option with a positive price.');
      return;
    }
    setError('');
    onSave({
      id: finalId,
      name: name.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      rawImage: rawImage.trim() || 'preset:win11-boot',
      imageAlt: imageAlt.trim() || name.trim(),
      format: format.trim() || 'Digital Toolkit',
      includes,
      variants: cleanVariants,
      sortOrder: Number(sortOrder) || 0,
    });
  };

  return (
    <EditorShell
      title={isNew ? 'Add Virtual USB Product' : `Edit ${initial?.name}`}
      subtitle="Changes publish directly to the live Virtual USB store"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Product Name">
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (isNew && !id) setId(slugifyId(e.target.value, 64));
                }}
                maxLength={120}
                className={inputCls}
                style={inputStyle}
                placeholder="e.g. Google TV Recovery Kit"
              />
            </Field>
            <Field label="Slug ID" hint={isNew ? 'Auto-generated if blank' : 'Immutable'}>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                disabled={!isNew}
                maxLength={64}
                className={`${inputCls} font-mono-tech disabled:opacity-60`}
                style={inputStyle}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Subtitle">
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                maxLength={160}
                className={inputCls}
                style={inputStyle}
              />
            </Field>
            <Field label="Format Label">
              <input
                type="text"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                maxLength={120}
                className={inputCls}
                style={inputStyle}
              />
            </Field>
          </div>

          <Field label="Description">
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              className={inputCls}
              style={inputStyle}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Artwork Preset or HTTPS URL">
              <select
                value={rawImage.startsWith('preset:') ? rawImage : '__custom'}
                onChange={(e) => {
                  if (e.target.value !== '__custom') setRawImage(e.target.value);
                  else setRawImage('https://');
                }}
                className={inputCls}
                style={inputStyle}
              >
                {MEDIA_PRESETS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
                <option value="__custom">Custom HTTPS URL</option>
              </select>
            </Field>
            <Field label="Image Value">
              <input
                type="text"
                value={rawImage}
                onChange={(e) => setRawImage(e.target.value)}
                maxLength={600}
                className={`${inputCls} font-mono-tech`}
                style={inputStyle}
              />
            </Field>
            <Field label="Sort Order">
              <input
                type="number"
                min={0}
                max={9999}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className={`${inputCls} font-mono-tech`}
                style={inputStyle}
              />
            </Field>
          </div>

          <Field label="Image Alt Text">
            <input
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              maxLength={240}
              className={inputCls}
              style={inputStyle}
            />
          </Field>

          <Field label="Included Checklist" hint="One item per line (max 12)">
            <textarea
              rows={4}
              value={includesText}
              onChange={(e) => setIncludesText(e.target.value)}
              className={inputCls}
              style={inputStyle}
              placeholder="GPT / UEFI boot preset&#10;SHA-256 verification script"
            />
          </Field>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                Layout Options &amp; Pricing (max 6)
              </label>
              {variants.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      { id: `opt-${prev.length + 1}`, label: '64 GB Layout', price: 29 },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Layout</span>
                </button>
              )}
            </div>
            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Label"
                    value={v.label}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, label: e.target.value } : row))
                      )
                    }
                    className={`col-span-6 ${inputCls}`}
                    style={inputStyle}
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Price (₹)"
                    value={v.price}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, price: Number(e.target.value) } : row
                        )
                      )
                    }
                    className={`col-span-4 font-mono-tech ${inputCls}`}
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    disabled={variants.length <= 1}
                    onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-2 p-2.5 rounded-xl border inline-flex items-center justify-center cursor-pointer hover:text-red-400 disabled:opacity-30"
                    style={{ borderColor: 'var(--glass-border)', color: 'var(--text-muted)' }}
                    aria-label="Remove layout"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>

        <div
          className="shrink-0 px-6 py-4 border-t flex items-center justify-end gap-3"
          style={{ borderColor: 'var(--divider)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="btn-glass-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="btn-electric px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}
          </button>
        </div>
      </form>
    </EditorShell>
  );
}

export function WindowsIsoEditorModal({
  initial,
  isNew,
  busy,
  onSave,
  onClose,
}: {
  initial: StoredWindowsIso | null;
  isNew: boolean;
  busy: boolean;
  onSave: (data: Omit<StoredWindowsIso, 'inFirestore'>) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [id, setId] = useState(initial?.id ?? '');
  const [tagline, setTagline] = useState(initial?.tagline ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [version, setVersion] = useState(initial?.version ?? '');
  const [build, setBuild] = useState(initial?.build ?? '');
  const [architecture, setArchitecture] = useState(initial?.architecture ?? '64-bit (x64)');
  const [fileSize, setFileSize] = useState(initial?.fileSize ?? '5.0 GB approx.');
  const [releaseDate, setReleaseDate] = useState(initial?.releaseDate ?? '');
  const [supportStatus, setSupportStatus] = useState(initial?.supportStatus ?? 'Actively Supported');
  const [sourceLabel, setSourceLabel] = useState(initial?.sourceLabel ?? 'Microsoft Official Download');
  const [officialUrl, setOfficialUrl] = useState(initial?.officialUrl ?? 'https://www.microsoft.com/');
  const [editionsText, setEditionsText] = useState((initial?.editions ?? ['Home', 'Pro']).join('\n'));
  const [reqsText, setReqsText] = useState(
    (initial?.requirements ?? [{ label: 'Processor', value: '1 GHz+ dual-core 64-bit CPU' }])
      .map((r) => `${r.label}: ${r.value}`)
      .join('\n')
  );
  const [verifyCommand, setVerifyCommand] = useState(initial?.verifyCommand ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 10);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const finalId = isNew ? slugifyId(id || name, 32) : initial!.id;
    if (!name.trim() || !tagline.trim() || !description.trim() || !version.trim()) {
      setError('Name, tagline, version, and description are required.');
      return;
    }
    if (!isValidHttpsUrl(officialUrl.trim())) {
      setError('Official URL must start with https://');
      return;
    }
    const editions = editionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const requirements = reqsText
      .split('\n')
      .map((line) => {
        const idx = line.indexOf(':');
        if (idx <= 0) return null;
        return { label: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() };
      })
      .filter((r): r is { label: string; value: string } => Boolean(r && r.label && r.value));

    if (editions.length === 0 || requirements.length === 0) {
      setError('Provide at least one edition and one requirement line (format: Label: Value).');
      return;
    }
    setError('');
    onSave({
      id: finalId,
      name: name.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      version: version.trim(),
      build: build.trim() || 'Build N/A',
      architecture: architecture.trim(),
      fileSize: fileSize.trim(),
      releaseDate: releaseDate.trim() || '—',
      supportStatus: supportStatus.trim(),
      sourceLabel: sourceLabel.trim(),
      officialUrl: officialUrl.trim(),
      editions,
      requirements,
      verifyCommand: verifyCommand.trim() || 'Get-FileHash -Algorithm SHA256',
      notes: notes.trim() || 'Official Microsoft reference.',
      sortOrder: Number(sortOrder) || 0,
    });
  };

  return (
    <EditorShell
      title={isNew ? 'Add Windows ISO Release' : `Edit ${initial?.name}`}
      subtitle="Keep download links pointed to official https:// Microsoft portals"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Release Name">
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (isNew && !id) setId(slugifyId(e.target.value, 32));
                }}
                maxLength={80}
                className={inputCls}
                style={inputStyle}
              />
            </Field>
            <Field label="ID">
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                disabled={!isNew}
                maxLength={32}
                className={`${inputCls} font-mono-tech disabled:opacity-60`}
                style={inputStyle}
              />
            </Field>
          </div>
          <Field label="Tagline">
            <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={140} className={inputCls} style={inputStyle} />
          </Field>
          <Field label="Description">
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} className={inputCls} style={inputStyle} />
          </Field>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Field label="Version">
              <input type="text" value={version} onChange={(e) => setVersion(e.target.value)} maxLength={60} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Build">
              <input type="text" value={build} onChange={(e) => setBuild(e.target.value)} maxLength={60} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="File Size">
              <input type="text" value={fileSize} onChange={(e) => setFileSize(e.target.value)} maxLength={60} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Architecture">
              <input type="text" value={architecture} onChange={(e) => setArchitecture(e.target.value)} maxLength={100} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Release Date">
              <input type="text" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} maxLength={40} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Sort Order">
              <input type="number" min={0} max={9999} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className={`${inputCls} font-mono-tech`} style={inputStyle} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Support Status">
              <input type="text" value={supportStatus} onChange={(e) => setSupportStatus(e.target.value)} maxLength={80} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Source Label">
              <input type="text" value={sourceLabel} onChange={(e) => setSourceLabel(e.target.value)} maxLength={80} className={inputCls} style={inputStyle} />
            </Field>
          </div>
          <Field label="Official Download / Lifecycle URL (https://)">
            <input type="url" value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} maxLength={400} className={`${inputCls} font-mono-tech`} style={inputStyle} />
          </Field>
          <Field label="SHA-256 Verify Command">
            <input type="text" value={verifyCommand} onChange={(e) => setVerifyCommand(e.target.value)} maxLength={400} className={`${inputCls} font-mono-tech`} style={inputStyle} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Editions" hint="One per line">
              <textarea rows={4} value={editionsText} onChange={(e) => setEditionsText(e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Requirements" hint="Label: Value per line">
              <textarea rows={4} value={reqsText} onChange={(e) => setReqsText(e.target.value)} className={inputCls} style={inputStyle} />
            </Field>
          </div>
          <Field label="Lifecycle Notes">
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1200} className={inputCls} style={inputStyle} />
          </Field>
          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>
        <div className="shrink-0 px-6 py-4 border-t flex justify-end gap-3" style={{ borderColor: 'var(--divider)' }}>
          <button type="button" onClick={onClose} className="btn-glass-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="btn-electric px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60">
            {busy ? 'Saving...' : isNew ? 'Create Release' : 'Save Changes'}
          </button>
        </div>
      </form>
    </EditorShell>
  );
}

export function TutorialEditorModal({
  initial,
  isNew,
  busy,
  onSave,
  onClose,
}: {
  initial: StoredTutorial | null;
  isNew: boolean;
  busy: boolean;
  onSave: (data: Omit<StoredTutorial, 'image' | 'inFirestore'>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [id, setId] = useState(initial?.id ?? '');
  const [category, setCategory] = useState(initial?.category ?? 'Guides');
  const [readTime, setReadTime] = useState(initial?.readTime ?? '5 min read');
  const [published, setPublished] = useState(initial?.published ?? 'Jan 2026');
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '');
  const [rawImage, setRawImage] = useState(initial?.rawImage ?? 'preset:usb-install');
  const [imageAlt, setImageAlt] = useState(initial?.imageAlt ?? '');
  const [intro, setIntro] = useState(initial?.intro ?? '');
  const [tip, setTip] = useState(initial?.tip ?? '');
  const [steps, setSteps] = useState(
    initial?.steps?.length ? initial.steps : [{ title: '1. Getting started', body: '', command: '' }]
  );
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 10);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const finalId = isNew ? slugifyId(id || title, 80) : initial!.id;
    const validSteps = steps.filter((s) => s.title.trim() && s.body.trim());
    if (!title.trim() || !excerpt.trim() || !intro.trim() || validSteps.length === 0) {
      setError('Title, excerpt, intro, and at least one completed step are required.');
      return;
    }
    setError('');
    onSave({
      id: finalId,
      category: category.trim() || 'Guides',
      title: title.trim(),
      excerpt: excerpt.trim(),
      readTime: readTime.trim() || '5 min read',
      published: published.trim() || '2026',
      rawImage: rawImage.trim() || 'preset:usb-install',
      imageAlt: imageAlt.trim() || title.trim(),
      intro: intro.trim(),
      steps: validSteps,
      tip: tip.trim(),
      sortOrder: Number(sortOrder) || 0,
    });
  };

  return (
    <EditorShell
      title={isNew ? 'Add Tutorial' : 'Edit Tutorial'}
      subtitle="Step-by-step guide displayed in the Tutorials & Guides section"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Title">
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (isNew && !id) setId(slugifyId(e.target.value, 80));
                }}
                maxLength={160}
                className={inputCls}
                style={inputStyle}
              />
            </Field>
            <Field label="Slug ID">
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                disabled={!isNew}
                maxLength={80}
                className={`${inputCls} font-mono-tech disabled:opacity-60`}
                style={inputStyle}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Field label="Category">
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} maxLength={50} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Read Time">
              <input type="text" value={readTime} onChange={(e) => setReadTime(e.target.value)} maxLength={40} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Published">
              <input type="text" value={published} onChange={(e) => setPublished(e.target.value)} maxLength={40} className={inputCls} style={inputStyle} />
            </Field>
            <Field label="Sort Order">
              <input type="number" min={0} max={9999} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className={`${inputCls} font-mono-tech`} style={inputStyle} />
            </Field>
          </div>
          <Field label="Excerpt">
            <textarea rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={400} className={inputCls} style={inputStyle} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Artwork Preset">
              <select
                value={rawImage.startsWith('preset:') ? rawImage : '__custom'}
                onChange={(e) => {
                  if (e.target.value !== '__custom') setRawImage(e.target.value);
                  else setRawImage('https://');
                }}
                className={inputCls}
                style={inputStyle}
              >
                {MEDIA_PRESETS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
                <option value="__custom">Custom HTTPS URL</option>
              </select>
            </Field>
            <Field label="Image Value">
              <input type="text" value={rawImage} onChange={(e) => setRawImage(e.target.value)} maxLength={600} className={`${inputCls} font-mono-tech`} style={inputStyle} />
            </Field>
          </div>
          <Field label="Image Alt Text">
            <input type="text" value={imageAlt} onChange={(e) => setImageAlt(e.target.value)} maxLength={240} className={inputCls} style={inputStyle} />
          </Field>
          <Field label="Intro Paragraph">
            <textarea rows={2} value={intro} onChange={(e) => setIntro(e.target.value)} maxLength={1200} className={inputCls} style={inputStyle} />
          </Field>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                Steps ({steps.length}/15)
              </label>
              {steps.length < 15 && (
                <button
                  type="button"
                  onClick={() =>
                    setSteps((prev) => [
                      ...prev,
                      { title: `${prev.length + 1}. `, body: '', command: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Step</span>
                </button>
              )}
            </div>
            {steps.map((s, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border space-y-2"
                style={{ backgroundColor: 'var(--code-bg)', borderColor: 'var(--divider)' }}
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Step title"
                    value={s.title}
                    onChange={(e) =>
                      setSteps((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row))
                      )
                    }
                    className={inputCls}
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    disabled={steps.length <= 1}
                    onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-2.5 rounded-xl border cursor-pointer hover:text-red-400 disabled:opacity-30"
                    style={{ borderColor: 'var(--glass-border)', color: 'var(--text-muted)' }}
                    aria-label="Remove step"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Step instructions"
                  value={s.body}
                  onChange={(e) =>
                    setSteps((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, body: e.target.value } : row))
                    )
                  }
                  className={inputCls}
                  style={inputStyle}
                />
                <input
                  type="text"
                  placeholder="Optional terminal command"
                  value={s.command ?? ''}
                  onChange={(e) =>
                    setSteps((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, command: e.target.value } : row))
                    )
                  }
                  className={`${inputCls} font-mono-tech`}
                  style={inputStyle}
                />
              </div>
            ))}
          </div>
          <Field label="Pro Tip">
            <input type="text" value={tip} onChange={(e) => setTip(e.target.value)} maxLength={600} className={inputCls} style={inputStyle} />
          </Field>
          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>
        <div className="shrink-0 px-6 py-4 border-t flex justify-end gap-3" style={{ borderColor: 'var(--divider)' }}>
          <button type="button" onClick={onClose} className="btn-glass-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="btn-electric px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60">
            {busy ? 'Saving...' : isNew ? 'Create Tutorial' : 'Save Changes'}
          </button>
        </div>
      </form>
    </EditorShell>
  );
}

export function FaqEditorModal({
  initial,
  isNew,
  busy,
  onSave,
  onClose,
}: {
  initial: StoredFaqItem | null;
  isNew: boolean;
  busy: boolean;
  onSave: (data: Omit<StoredFaqItem, 'inFirestore'>) => void;
  onClose: () => void;
}) {
  const [category, setCategory] = useState<FaqCategory>(initial?.category ?? 'Activation');
  const [question, setQuestion] = useState(initial?.question ?? '');
  const [answer, setAnswer] = useState(initial?.answer ?? '');
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 10);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (question.trim().length < 5 || answer.trim().length < 5) {
      setError('Question and answer must each be at least 5 characters.');
      return;
    }
    setError('');
    onSave({
      id: isNew ? slugifyId(`faq-${question.slice(0, 40)}`, 80) : initial!.id,
      category,
      question: question.trim(),
      answer: answer.trim(),
      sortOrder: Number(sortOrder) || 0,
    });
  };

  return (
    <EditorShell
      title={isNew ? 'Add FAQ Item' : 'Edit FAQ Item'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FaqCategory)}
              className={inputCls}
              style={inputStyle}
            >
              <option value="Activation">Activation</option>
              <option value="Bootable USB">Bootable USB</option>
              <option value="Hardware">Hardware</option>
              <option value="Safety">Safety</option>
            </select>
          </Field>
          <Field label="Sort Order">
            <input type="number" min={0} max={9999} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className={`${inputCls} font-mono-tech`} style={inputStyle} />
          </Field>
        </div>
        <Field label="Question">
          <input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={300} className={inputCls} style={inputStyle} />
        </Field>
        <Field label="Answer">
          <textarea rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={2000} className={inputCls} style={inputStyle} />
        </Field>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-glass-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="btn-electric px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60">
            {busy ? 'Saving...' : isNew ? 'Create FAQ' : 'Save Changes'}
          </button>
        </div>
      </form>
    </EditorShell>
  );
}

export function OrderEditorModal({
  order,
  busy,
  onSave,
  onClose,
}: {
  order: OrderRecord;
  busy: boolean;
  onSave: (orderId: string, status: OrderStatus, adminNotes: string) => void;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [notes, setNotes] = useState(order.adminNotes ?? '');

  return (
    <EditorShell
      title={`Order ${order.orderRef}`}
      subtitle={`Placed ${formatFirestoreDate(order.createdAt)}`}
      onClose={onClose}
    >
      <div className="p-6 space-y-4">
        <div
          className="rounded-xl border p-4 space-y-2 text-sm"
          style={{ backgroundColor: 'var(--code-bg)', borderColor: 'var(--divider)' }}
        >
          <div className="flex justify-between gap-2">
            <span style={{ color: 'var(--text-muted)' }}>Customer</span>
            <span style={{ color: 'var(--text-primary)' }} className="font-medium">
              {order.customerName}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span style={{ color: 'var(--text-muted)' }}>Email</span>
            <span style={{ color: 'var(--text-primary)' }} className="font-mono-tech text-xs">
              {order.customerEmail}
            </span>
          </div>
          <div className="pt-2 border-t space-y-1 text-xs" style={{ borderColor: 'var(--divider)' }}>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-2" style={{ color: 'var(--text-secondary)' }}>
                <span>
                  {item.qty}× {item.name} ({item.variantLabel})
                </span>
                <span className="font-mono-tech">₹{item.price * item.qty}</span>
              </div>
            ))}
          </div>
          <div
            className="pt-2 border-t flex justify-between font-bold"
            style={{ borderColor: 'var(--divider)', color: 'var(--text-primary)' }}
          >
            <span>Subtotal</span>
            <span className="font-mono-tech">₹{order.subtotal}</span>
          </div>
        </div>

        <Field label="Order Status">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className={inputCls}
            style={inputStyle}
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </Field>
        <Field label="Admin Notes" hint="Visible to the customer on their order card">
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            className={inputCls}
            style={inputStyle}
            placeholder="Delivery link instructions or status note..."
          />
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-glass-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer">
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSave(order.id, status, notes)}
            className="btn-electric px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Updating...' : 'Update Order'}
          </button>
        </div>
      </div>
    </EditorShell>
  );
}

export function MessageEditorModal({
  message,
  busy,
  onSave,
  onClose,
}: {
  message: ContactMessageRecord;
  busy: boolean;
  onSave: (msgId: string, status: MessageStatus, adminNotes: string) => void;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<MessageStatus>(message.status);
  const [notes, setNotes] = useState(message.adminNotes ?? '');

  return (
    <EditorShell
      title={message.topic}
      subtitle={`From ${message.name} · ${formatFirestoreDate(message.createdAt)}`}
      onClose={onClose}
    >
      <div className="p-6 space-y-4">
        <div
          className="rounded-xl border p-4 space-y-3"
          style={{ backgroundColor: 'var(--code-bg)', borderColor: 'var(--divider)' }}
        >
          <p className="text-xs font-mono-tech" style={{ color: 'var(--accent-secondary)' }}>
            {message.email}
          </p>
          <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>
            {message.message}
          </p>
        </div>
        <Field label="Status">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as MessageStatus)}
            className={inputCls}
            style={inputStyle}
          >
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="resolved">Resolved</option>
          </select>
        </Field>
        <Field label="Internal Notes">
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            className={inputCls}
            style={inputStyle}
            placeholder="Follow-up notes..."
          />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-glass-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer">
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            onClick={() => onSave(message.id, status, notes)}
            className="btn-electric px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Saving...' : 'Save Status'}
          </button>
        </div>
      </div>
    </EditorShell>
  );
}
