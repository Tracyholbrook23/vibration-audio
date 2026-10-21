import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface SearchItem {
  slug: string;
  name: string;
  category: string;
  price: string;
  from: boolean;
  image: string;
  terms: string;
}

interface Props {
  items: SearchItem[];
  categories: { name: string; href: string }[];
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim();

export default function Search({ items, categories }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const tokens = norm(q).split(' ').filter(Boolean);
    if (!tokens.length) return [];
    return items
      .map((it, i) => {
        const name = norm(it.name);
        const hay = `${name} ${it.terms}`;
        if (!tokens.every((t) => hay.includes(t))) return null;
        // Words found in the product name rank first, then the store's own order
        const nameHits = tokens.filter((t) => name.includes(t)).length;
        const score = -nameHits * 1000 + (name.startsWith(tokens[0]) ? 0 : 100) + i;
        return { it, score };
      })
      .filter((r): r is { it: SearchItem; score: number } => Boolean(r))
      .sort((a, b) => a.score - b.score)
      .slice(0, 8)
      .map((r) => r.it);
  }, [q, items]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => input.current?.focus());
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => setActive(0), [q]);

  const go = (slug: string) => {
    setOpen(false);
    window.location.assign(`/product-page/${slug}`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-12 items-center justify-center transition-colors hover:text-volt"
        aria-label="Search products"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[22px] w-[22px]" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Portal to <body>: the header's blur/transform would otherwise trap this fixed panel */}
      {open && createPortal(
        <div className="fixed inset-0 z-[60] bg-ink/70 backdrop-blur-sm" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label="Search products">
          <div className="mx-auto flex h-full max-w-3xl flex-col bg-ink sm:mt-[10vh] sm:h-auto sm:max-h-[75vh] sm:border sm:border-line" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-line px-5 sm:px-6">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5 shrink-0 text-silver" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" strokeLinecap="round" />
              </svg>
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActive((a) => Math.min(a + 1, results.length - 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActive((a) => Math.max(a - 1, 0));
                  } else if (e.key === 'Enter' && results[active]) go(results[active].slug);
                }}
                type="search"
                inputMode="search"
                enterKeyHint="search"
                placeholder="Search batteries, subs, amps..."
                className="h-16 w-full bg-transparent text-[17px] text-paper outline-none placeholder:text-dim"
                aria-label="Search products"
              />
              <button type="button" onClick={() => setOpen(false)} className="shrink-0 px-2 py-3 text-[15px] font-medium text-silver hover:text-paper">
                Cancel
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-2 py-3 sm:px-3">
              {!q.trim() && (
                <div className="px-3 py-2">
                  <p className="text-[14px] text-dim">Browse</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {categories.map((c) => (
                      <a key={c.href} href={c.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center bg-panel-2 px-4 text-[15px] hover:bg-[#262c28]">
                        {c.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {q.trim() && results.length === 0 && (
                <div className="px-3 py-6">
                  <p className="text-[16px]">No products match "{q}".</p>
                  <p className="mt-1 text-[15px] text-silver">
                    Try "90ah", "neo", or "mono block". Or call <a href="tel:5123735949" className="text-volt">(512) 373-5949</a>.
                  </p>
                </div>
              )}

              <ul>
                {results.map((r, i) => (
                  <li key={r.slug}>
                    <a
                      href={`/product-page/${r.slug}`}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setActive(i)}
                      className={`flex items-center gap-4 p-3 transition-colors ${i === active ? 'bg-panel-2' : ''}`}
                    >
                      <img src={r.image} alt="" className="h-16 w-16 shrink-0 bg-photo object-contain p-1" loading="lazy" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[16px] font-semibold">{r.name}</span>
                        <span className="mt-0.5 block text-[14px] text-silver">
                          {r.category} / {r.from ? 'From ' : ''}
                          {r.price}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
