import { useState } from 'react';

/* Hotspots are percentages on /images/cmax-anatomy-*.webp (a real CMAX 90AH bank).
   Copy describes only what is visible in the photo or stated on vibrationaudio.net.
   Have Richie review this copy before launch. */
const parts = [
  { name: 'Panasonic cells', text: 'Genuine Panasonic lithium cells sit at the core of every CMAX bank.', x: 35, y: 81 },
  { name: 'Solid bus bars', text: 'Heavy silver bus bars connect the cell modules, bolted down at every terminal.', x: 46, y: 70 },
  { name: 'Etched branding', text: 'Vibration Audio branding is etched right into the bus bars.', x: 49, y: 47 },
  { name: 'Threaded clamp rod', text: 'A full-length threaded rod and nuts lock the frame together.', x: 52, y: 90.5 },
  { name: 'Mounting frame', text: 'A black mounting frame with feet gives the bank a solid base for install.', x: 94, y: 81 },
];

export default function CmaxAnatomy() {
  const [active, setActive] = useState(0);
  const part = parts[active];

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-14">
      {/* Photo with numbered hotspots */}
      <div className="lg:order-2 lg:col-span-7">
        <div className="relative overflow-hidden bg-panel">
          <div
            className="relative transition-transform duration-700 ease-out motion-reduce:transition-none lg:[transform:scale(var(--z))]"
            style={{ transformOrigin: `${part.x}% ${part.y}%`, ['--z' as string]: 1.18 }}
          >
            <img
              src="/images/cmax-anatomy-1400.webp"
              srcSet="/images/cmax-anatomy-800.webp 800w, /images/cmax-anatomy-1400.webp 1400w"
              sizes="(min-width: 1024px) 55vw, 100vw"
              alt="CMAX 90AH lithium battery bank, top view"
              width={800}
              height={854}
              loading="lazy"
              decoding="async"
              className="block w-full"
            />
            {parts.map((p, i) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setActive(i)}
                className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center text-[15px] font-bold transition-colors lg:h-7 lg:w-7 lg:text-[13px] ${
                  i === active ? 'bg-volt text-ink' : 'bg-ink/85 text-paper ring-1 ring-paper/40 hover:bg-ink'
                }`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                aria-label={`Show ${p.name}`}
                aria-pressed={i === active}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
        {/* Mobile: description of the selected part under the photo */}
        <div className="mt-4 bg-panel p-5 lg:hidden" aria-live="polite">
          <p className="text-[17px] font-semibold">
            <span className="mr-2 text-volt">{active + 1}.</span>
            {part.name}
          </p>
          <p className="mt-1 text-[16px] leading-relaxed text-silver">{part.text}</p>
        </div>
      </div>

      {/* Part list (desktop) */}
      <ol className="hidden border-t border-line lg:order-1 lg:col-span-5 lg:block">
        {parts.map((p, i) => (
          <li key={p.name} className="border-b border-line">
            <button
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              aria-pressed={i === active}
              className="flex w-full gap-4 py-5 text-left"
            >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center text-[14px] font-bold transition-colors ${i === active ? 'bg-volt text-ink' : 'bg-panel-2 text-paper'}`}>
                {i + 1}
              </span>
              <span>
                <span className={`block text-[18px] font-semibold transition-colors ${i === active ? 'text-paper' : 'text-silver'}`}>{p.name}</span>
                <span className={`mt-1 block text-[16px] leading-relaxed text-silver transition-all ${i === active ? 'max-h-24 opacity-100' : 'max-h-0 overflow-hidden opacity-0'}`}>
                  {p.text}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
