import { useState } from 'react';

interface Option {
  name: string;
  choices: string[];
}

interface Props {
  options?: Option[];
  inStock: boolean;
}

/* Variant + quantity selection. Add to cart wires into the Wix cart once the store is connected. */
export default function AddToCart({ options = [], inStock }: Props) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');

  const missing = options.filter((o) => !selected[o.name]);

  function handleAdd() {
    if (missing.length) {
      setNote(`Select ${missing.map((o) => o.name.toLowerCase()).join(' and ')} to continue.`);
      return;
    }
    setNote('Preview build: the cart connects to Wix in the next phase.');
  }

  return (
    <div className="mt-8 space-y-7">
      {options.map((option) => (
        <fieldset key={option.name}>
          <legend className="label mb-3">
            {option.name}
            {selected[option.name] && <span className="ml-2 text-paper">/ {selected[option.name]}</span>}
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
                  className={`min-w-16 border px-4 py-3 text-sm transition-colors ${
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
        <p className="label mb-3">Quantity</p>
        <div className="inline-flex border border-line">
          <button type="button" className="h-12 w-12 text-lg transition-colors hover:text-volt" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
            &minus;
          </button>
          <span className="flex h-12 w-12 items-center justify-center border-x border-line text-sm" aria-live="polite">
            {qty}
          </span>
          <button type="button" className="h-12 w-12 text-lg transition-colors hover:text-volt" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
            +
          </button>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!inStock}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:bg-panel-2 disabled:text-dim disabled:hover:translate-y-0"
        >
          {inStock ? 'Add to cart' : 'Sold out'}
          <span aria-hidden="true" className="text-lg leading-none">{inStock ? '+' : ''}</span>
        </button>
        {note && <p className="mt-3 text-sm text-silver" role="status">{note}</p>}
      </div>
    </div>
  );
}
