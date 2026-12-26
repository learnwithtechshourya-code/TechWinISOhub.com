import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, type FaqCategory, type FaqItem } from '../data/catalog';

const FAQ_FILTERS: ('All' | FaqCategory)[] = [
  'All',
  'Activation',
  'Bootable USB',
  'Hardware',
  'Safety',
];

export function FaqSection({ items = FAQ_ITEMS }: { items?: FaqItem[] }) {
  const [activeCategory, setActiveCategory] = useState<'All' | FaqCategory>('All');
  const [openId, setOpenId] = useState<string>(items[0]?.id ?? '');

  const visibleFaqs = useMemo(() => {
    if (activeCategory === 'All') return items;
    return items.filter((item) => item.category === activeCategory);
  }, [activeCategory, items]);

  const handleFilterChange = (category: 'All' | FaqCategory) => {
    setActiveCategory(category);
    const nextList =
      category === 'All'
        ? items
        : items.filter((item) => item.category === category);
    if (nextList.length > 0 && !nextList.some((item) => item.id === openId)) {
      setOpenId(nextList[0].id);
    }
  };

  return (
    <section id="faq" className="scroll-mt-24 py-20 sm:py-24">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p
            className="text-sm font-medium mb-2"
            style={{ color: 'var(--accent-secondary)' }}
          >
            Common Questions
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance"
            style={{ color: 'var(--text-primary)' }}
          >
            Frequently Asked Questions
          </h2>
          <p
            className="mt-3 text-base leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            Clear answers about Windows activation, creating bootable USB installers, hardware compatibility, and ISO verification.
          </p>
        </div>

        <div
          className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-1 mb-8"
          role="tablist"
          aria-label="Filter FAQ topics"
        >
          {FAQ_FILTERS.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(category)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'bg-[#1677FF] text-white' : 'hover:bg-blue-500/10'
                }`}
                style={active ? undefined : { color: 'var(--text-secondary)' }}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="glass-surface rounded-2xl overflow-hidden divide-y" style={{ borderColor: 'var(--divider)' }}>
          {visibleFaqs.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div key={item.id} style={{ borderColor: 'var(--divider)' }}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors hover:bg-blue-500/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
                  >
                    <div className="space-y-1 min-w-0">
                      <span
                        className="block text-xs font-medium"
                        style={{ color: 'var(--accent-secondary)' }}
                      >
                        {item.category}
                      </span>
                      <span
                        className="block font-display text-base sm:text-lg font-semibold leading-snug"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#00D4FF]' : ''
                      }`}
                      style={isOpen ? undefined : { color: 'var(--text-muted)' }}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="grid transition-[grid-template-rows,opacity] duration-250 ease-out"
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <p
                      className="px-6 pb-6 text-[15px] leading-relaxed max-w-3xl"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
