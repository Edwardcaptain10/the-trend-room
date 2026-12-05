'use client';
import Link from 'next/link';
import { useState } from 'react';
import Logo from './Logo';

export default function Header({ nav, logoUrl }: { nav: [string, string][]; logoUrl?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-[var(--bg)]/95 backdrop-blur border-b border-[var(--line)]">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-4 h-16">
        <Link href="/" onClick={() => setOpen(false)}><Logo logoUrl={logoUrl} /></Link>
        <nav className="hidden md:flex gap-6 text-sm font-medium" aria-label="Main">
          {nav.map(([l, h]) => <Link key={h} href={h} className="hover:text-gold transition-colors">{l}</Link>)}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/search" className="text-sm hover:text-gold">Search</Link>
          <button className="md:hidden border border-[var(--line)] rounded px-3 py-1.5 text-sm" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="md:hidden border-t border-[var(--line)] px-4 py-3 grid gap-1" aria-label="Mobile">
          {nav.map(([l, h]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="py-3 text-lg font-display font-semibold border-b border-[var(--line)]">{l}</Link>)}
          <Link href="/about" onClick={() => setOpen(false)} className="py-3">About</Link>
          <Link href="/contact" onClick={() => setOpen(false)} className="py-3">Contact</Link>
        </nav>
      )}
    </header>
  );
}
