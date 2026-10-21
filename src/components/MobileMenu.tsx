import { useEffect, useState } from 'react';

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
        className="flex h-10 w-10 flex-col items-center justify-center gap-1.5"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        <span className={`block h-px w-[23px] bg-paper transition-transform ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
        <span className={`block h-px w-[23px] bg-paper transition-transform ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
      </button>

      <nav
        id="mobile-menu"
        aria-label="Mobile"
        inert={!open}
        className={`fixed inset-x-0 top-[76px] z-40 flex flex-col border-b border-line bg-[#0c100d] px-[6vw] pb-9 pt-4 transition-all duration-300 ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0'
        }`}
      >
        {links.map((link, i) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className="flex items-baseline gap-4 border-b border-line py-4 font-display text-[32px] font-extrabold uppercase leading-none transition-colors hover:text-volt"
          >
            <span className="font-mono text-[10px] font-normal text-volt">{String(i + 1).padStart(2, '0')}</span>
            {link.label}
          </a>
        ))}
        <a href="/cmax" onClick={() => setOpen(false)} className="btn-primary mt-7">
          Shop batteries <span aria-hidden="true">&rarr;</span>
        </a>
        <a href="tel:5123735949" className="label mt-6 text-center">
          Call (512) 373-5949
        </a>
      </nav>
    </div>
  );
}
