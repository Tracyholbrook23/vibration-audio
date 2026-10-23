import { useEffect, useState } from 'react';
import { socials } from '../data/socials';

interface NavLink {
  label: string;
  href: string;
}

export default function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-12 w-12 flex-col items-center justify-center gap-1.5"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        <span className={`block h-0.5 w-6 bg-paper transition-transform ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
        <span className={`block h-0.5 w-6 bg-paper transition-transform ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
      </button>

      <nav
        id="mobile-menu"
        aria-label="Mobile"
        /* React 18 needs a string here: an empty string turns inert on, undefined leaves it off */
        {...({ inert: open ? undefined : '' } as Record<string, string | undefined>)}
        className={`fixed inset-x-0 top-[72px] z-40 flex flex-col border-b border-line bg-[#0c100d] px-[6vw] pb-9 pt-4 transition-all duration-300 ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0'
        }`}
      >
        {links.map((link, i) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className="flex items-baseline gap-4 border-b border-line py-5 font-display text-[34px] font-extrabold uppercase leading-none transition-colors hover:text-volt"
          >
            <span className="font-mono text-[13px] font-normal text-volt">{String(i + 1).padStart(2, '0')}</span>
            {link.label}
          </a>
        ))}
        <a href="/cmax" onClick={() => setOpen(false)} className="btn-primary mt-7 w-full">
          Shop batteries
        </a>
        <a href="tel:5123735949" className="mt-3 flex min-h-12 items-center justify-center text-base text-silver">
          Call (512) 373-5949
        </a>
        <div className="mt-5 flex justify-center gap-3">
          {socials.map((s) => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Vibration Audio on ${s.name}`} className="flex h-12 w-12 items-center justify-center bg-panel-2">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true"><path d={s.icon} /></svg>
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
