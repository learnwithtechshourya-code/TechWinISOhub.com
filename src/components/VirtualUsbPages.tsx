import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  HardDrive,
  ShieldCheck,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { VIRTUAL_USBS, type VirtualUsbProduct } from '../data/catalog';
import type { CartItem } from './VirtualUsbSection';

interface VirtualUsbStorePageProps {
  products?: VirtualUsbProduct[];
  onNavigateHome: () => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (item: Omit<CartItem, 'qty'>) => void;
  totalBagCount: number;
  onOpenCart: () => void;
}

export function VirtualUsbStorePage({
  products = VIRTUAL_USBS,
  onNavigateHome,
  onSelectProduct,
  onAddToCart,
  totalBagCount,
  onOpenCart,
}: VirtualUsbStorePageProps) {
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.variants[0]?.id ?? 'default']))
  );
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleQuickAdd = (product: VirtualUsbProduct) => {
    const variantId = selectedVariants[product.id] ?? product.variants[0].id;
    const variant =
      product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    onAddToCart({
      productId: product.id,
      name: product.name,
      variantId: variant.id,
      variantLabel: variant.label,
      price: variant.price,
      image: product.image,
    });
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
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

        <button
          type="button"
          onClick={onOpenCart}
          className="btn-glass-secondary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>View Bag ({totalBagCount})</span>
        </button>
      </div>

      {/* Store Hero Header */}
      <div className="glass-surface rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p
            className="text-sm font-medium"
            style={{ color: 'var(--accent-secondary)' }}
          >
            Tech WinISO Hub Store
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-balance"
            style={{ color: 'var(--text-primary)' }}
          >
            Virtual USB Store
          </h1>
          <p
            className="text-base leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            Select any toolkit below to open its full product page, compare layout options, review included scripts, and add it to your bag.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 shrink-0 text-xs sm:text-sm">
          <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <Zap className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
            <span>Instant Setup</span>
          </div>
          <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
            <span>Hash Verified</span>
          </div>
          <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <Download className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
            <span>Digital Pack</span>
          </div>
        </div>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const activeVariantId =
            selectedVariants[product.id] ?? product.variants[0].id;
          const activeVariant =
            product.variants.find((v) => v.id === activeVariantId) ??
            product.variants[0];
          const isAdded = justAddedId === product.id;

          return (
            <article
              key={product.id}
              className="glass-surface glass-surface-interactive rounded-2xl overflow-hidden flex flex-col h-full"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product.id)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#050B18] cursor-pointer text-left block"
                aria-label={`Open ${product.name} product page`}
              >
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050B18]/75 via-transparent to-transparent pointer-events-none" />
              </button>

              <div className="p-5 sm:p-6 flex flex-col flex-1">
                <p
                  className="text-xs font-medium"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  {product.format}
                </p>

                <div className="mt-1.5 flex items-baseline justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.id)}
                    className="font-display text-lg sm:text-xl font-bold tracking-tight text-left cursor-pointer hover:text-[#00D4FF] transition-colors"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {product.name}
                  </button>
                  <span
                    className="font-mono-tech text-lg font-bold shrink-0"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    ₹{activeVariant.price}
                  </span>
                </div>

                <p
                  className="text-sm leading-relaxed mt-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {product.description}
                </p>

                <div className="mt-auto pt-5 space-y-2.5">
                  <div
                    className="flex items-center gap-1.5 p-1 rounded-xl border"
                    style={{
                      backgroundColor: 'var(--code-bg)',
                      borderColor: 'var(--glass-border)',
                    }}
                  >
                    {product.variants.map((variant) => {
                      const selected = variant.id === activeVariant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [product.id]: variant.id,
                            }))
                          }
                          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                            selected
                              ? 'bg-[#1677FF] text-white'
                              : 'hover:bg-blue-500/10'
                          }`}
                          style={selected ? undefined : { color: 'var(--text-secondary)' }}
                        >
                          {variant.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.id)}
                      className="btn-glass-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>View Product</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product)}
                      className="btn-electric inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add · ₹{activeVariant.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        Disclaimer: Virtual USB kits are digital configuration packs, scripts, and guides only — they do not include Windows licenses or copyrighted Microsoft ISO images.
      </p>
    </div>
  );
}

interface VirtualUsbProductPageProps {
  product: VirtualUsbProduct;
  allProducts?: VirtualUsbProduct[];
  onBackToStore: () => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (item: Omit<CartItem, 'qty'>) => void;
  onOpenCart: () => void;
}

export function VirtualUsbProductPage({
  product,
  allProducts = VIRTUAL_USBS,
  onBackToStore,
  onSelectProduct,
  onAddToCart,
  onOpenCart,
}: VirtualUsbProductPageProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id ?? 'default');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const relatedProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = (openBagAfter: boolean) => {
    onAddToCart({
      productId: product.id,
      name: product.name,
      variantId: activeVariant.id,
      variantLabel: activeVariant.label,
      price: activeVariant.price,
      image: product.image,
    });
    if (openBagAfter) {
      onOpenCart();
    } else {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1400);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer transition-colors hover:text-[#00D4FF]"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Virtual USB Store</span>
        </button>

        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Virtual USB / <span style={{ color: 'var(--text-primary)' }}>{product.name}</span>
        </div>
      </div>

      {/* Product Detail Split */}
      <div className="glass-surface rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#050B18] border" style={{ borderColor: 'var(--glass-border)' }}>
            <img
              src={product.image}
              alt={product.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div
            className="grid grid-cols-3 gap-3 text-center py-4 px-3 rounded-xl border"
            style={{
              backgroundColor: 'var(--code-bg)',
              borderColor: 'var(--glass-border)',
            }}
          >
            <div>
              <HardDrive
                className="w-4 h-4 mx-auto mb-1"
                style={{ color: 'var(--accent-secondary)' }}
              />
              <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                {activeVariant.label}
              </p>
            </div>
            <div>
              <ShieldCheck
                className="w-4 h-4 mx-auto mb-1"
                style={{ color: 'var(--accent-secondary)' }}
              />
              <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                SHA-256 Guide
              </p>
            </div>
            <div>
              <Zap
                className="w-4 h-4 mx-auto mb-1"
                style={{ color: 'var(--accent-secondary)' }}
              />
              <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                Digital Pack
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <p
              className="text-sm font-medium"
              style={{ color: 'var(--accent-secondary)' }}
            >
              {product.format}
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1.5"
              style={{ color: 'var(--text-primary)' }}
            >
              {product.name}
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {product.subtitle}
            </p>
            <p
              className="font-mono-tech text-3xl font-bold mt-4"
              style={{ color: 'var(--text-primary)' }}
            >
              ₹{activeVariant.price}
            </p>
          </div>

          <p
            className="text-[15px] leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {product.description}
          </p>

          <div className="space-y-2.5">
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Choose Layout Size
            </p>
            <div className="grid grid-cols-2 gap-3">
              {product.variants.map((variant) => {
                const selected = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#00D4FF] bg-[#1677FF]/15'
                        : 'hover:border-[#00D4FF]/40'
                    }`}
                    style={
                      selected
                        ? undefined
                        : {
                            backgroundColor: 'var(--code-bg)',
                            borderColor: 'var(--glass-border)',
                          }
                    }
                  >
                    <p
                      className="text-sm font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {variant.label}
                    </p>
                    <p
                      className="text-xs font-mono-tech mt-0.5"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      ₹{variant.price}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              What&apos;s Included
            </p>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {product.includes.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: 'var(--accent-secondary)' }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleAdd(true)}
              className="btn-electric inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <span>Buy Now · ₹{activeVariant.price}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleAdd(false)}
              className="btn-glass-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Digital demo storefront: kits contain deployment presets, helper scripts, and guides only (no Windows product keys or copyrighted ISO files).
          </p>
        </div>
      </div>

      {/* Related Virtual USB Kits */}
      <div className="space-y-4">
        <h2
          className="font-display text-xl font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          More Virtual USB Kits
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {relatedProducts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectProduct(item.id)}
              className="glass-surface glass-surface-interactive rounded-2xl p-4 flex items-center gap-4 text-left cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.imageAlt}
                referrerPolicy="no-referrer"
                className="w-24 h-18 rounded-xl object-cover shrink-0 bg-[#050B18]"
              />
              <div className="min-w-0 flex-1">
                <p
                  className="font-display text-base font-bold truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.name}
                </p>
                <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                  {item.subtitle}
                </p>
                <p
                  className="text-xs font-mono-tech font-semibold mt-1"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  From ₹{item.variants[0].price}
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
    </div>
  );
}
