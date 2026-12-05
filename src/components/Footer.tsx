import Link from 'next/link';
import Logo from './Logo';
const SOCIAL: [string, string][] = [['Instagram','instagram'],['TikTok','tiktok'],['Facebook','facebook'],['X','x'],['YouTube','youtube']];
export default function Footer({ social, tagline, text, email }: { social: Record<string, string>; tagline: string; text?: string; email?: string }) {
  return (
    <footer className="mt-20 bg-ink text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 md:grid-cols-3">
        <div><Logo /><p className="mt-3 text-sm text-ivory/70">{tagline}</p>{text && <p className="mt-2 text-sm text-ivory/60">{text}</p>}</div>
        <nav aria-label="Footer" className="grid gap-2 text-sm content-start">
          <Link href="/about">About</Link><Link href="/contact">Contact and story submissions</Link><Link href="/editorial-standards">Editorial standards</Link>
          {email && <a href={`mailto:${email}`}>{email}</a>}
        </nav>
        <ul className="flex flex-wrap gap-4 text-sm content-start">
          {SOCIAL.filter(([, k]) => social?.[k]).map(([l, k]) => <li key={k}><a className="hover:text-gold" href={social[k]} rel="noopener noreferrer" target="_blank">{l}</a></li>)}
        </ul>
      </div>
      <p className="border-t border-white/10 text-center text-xs text-ivory/50 py-4">© {new Date().getFullYear()} THE TREND ROOM</p>
    </footer>
  );
}
