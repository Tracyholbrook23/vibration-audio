import { useEffect, useMemo, useRef, useState } from 'react';

interface Option {
  name: string;
  choices: string[];
}

interface Variant {
  choices: string[];
  price: number;
  comparePrice: number | null;
  inStock: boolean;
}

interface Props {
  options: Option[];
  variants: Variant[];
  price: number;
  compareAtPrice: number | null;
  inStock: boolean;
  priceFrom: boolean;
}

const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

/* Options, live price, quantity, and add to cart. The cart wires into Wix once the store is connected. */
export default function AddToCart({ options, variants, price, compareAtPrice, inStock, priceFrom }: Props) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const buyRef = useRef<HTMLButtonElement>(null);
  const [showBar, setShowBar] = useState(false);

  /* Phone sticky bar: shows once the main Add to cart button scrolls up off screen */
  useEffect(() => {
    const el = buyRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const missing = options.filter((o) => !selected[o.name]);
  const variant = useMemo(() => {
    if (!variants.length || missing.length) return null;
    return variants.find((v) => v.choices.every((c, i) => c === selected[options[i]?.name])) ?? null;
  }, [selected, variants, options, missing.length]);

  const shownPrice = variant?.price ?? price;
  const shownCompare = variant ? variant.comparePrice : compareAtPrice;
  const available = variant ? variant.inStock : inStock;

  function handleAdd() {
    if (missing.length) {
      setNote(`Please choose ${missing.map((o) => o.name).join(' and ')}.`);
      return;
    }
    setNote('Preview build: the cart connects to Wix in the next phase.');
  }

  return (
    <div>
      <div className="mt-4 flex flex-wrap items-baseline gap-x-3">
        {priceFrom && !variant && <span className="text-[16px] text-silver">From</span>}
        <span className="text-[28px] font-semibold">{money(shownPrice)}</span>
        {shownCompare && shownCompare > shownPrice && <span className="text-[18px] text-dim line-through">{money(shownCompare)}</span>}
      </div>
      <p className={`mt-2 flex items-center gap-2 text-[15px] ${available ? 'text-volt' : 'text-silver'}`}>
        <span className={`h-2 w-2 ${available ? 'bg-volt' : 'bg-dim'}`} />
        {available ? 'In stock' : 'Out of stock'}
      </p>

      <div className="mt-8 space-y-7">
        {options.map((option) => (
          <fieldset key={option.name}>
            <legend className="mb-3 text-[15px] font-semibold">
              {option.name}
              {selected[option.name] && <span className="ml-2 font-normal text-silver">{selected[option.name]}</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {option.choices.map((choice) => {
                const active = selected[option.name] === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => {
                      setSelected((s) => ({ ...s, [option.name]: choice }));
                      setNote('');
                    }}
                    aria-pressed={active}
                    className={`min-h-12 min-w-16 border px-5 text-[15px] transition-colors ${
                      active ? 'border-volt bg-volt text-ink' : 'border-line text-paper hover:border-silver'
                    }`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div>
          <p className="mb-3 text-[15px] font-semibold">Quantity</p>
          <div className="inline-flex border border-line">
            <button type="button" className="h-12 w-12 text-xl transition-colors hover:text-volt" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
              &minus;
            </button>
            <span className="flex h-12 w-12 items-center justify-center border-x border-line text-base" aria-live="polite">{qty}</span>
            <button type="button" className="h-12 w-12 text-xl transition-colors hover:text-volt" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
              +
            </button>
          </div>
        </div>

        <div>
          <button
            ref={buyRef}
            type="button"
            onClick={handleAdd}
            disabled={!available}
            className="btn-primary w-full !min-h-[60px] !text-[17px] disabled:cursor-not-allowed disabled:bg-panel-2 disabled:text-dim"
          >
            {available ? 'Add to cart' : 'Out of stock'}
          </button>
          {note && <p className="mt-3 text-[15px] text-silver" role="status">{note}</p>}
        </div>
      </div>

      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-sm transition-transform duration-300 lg:hidden ${
          showBar ? 'translate-y-0' : 'translate-y-full'
        }`}
        aria-hidden={!showBar}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[20px] font-semibold leading-tight">{money(shownPrice)}</p>
            {missing.length > 0 && <p className="truncate text-[13px] text-silver">Choose {missing.map((o) => o.name).join(' and ')}</p>}
          </div>
          <button
            type="button"
            tabIndex={showBar ? 0 : -1}
            disabled={!available}
            onClick={() => {
              if (missing.length) {
                document.getElementById('buy')?.scrollIntoView({ behavior: 'smooth' });
                setNote(`Please choose ${missing.map((o) => o.name).join(' and ')}.`);
              } else handleAdd();
            }}
            className="btn-primary !min-h-[52px] shrink-0 !px-6 disabled:bg-panel-2 disabled:text-dim"
          >
            {!available ? 'Out of stock' : missing.length ? 'Choose options' : 'Add to cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
