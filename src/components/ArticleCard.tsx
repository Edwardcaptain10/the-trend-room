import Link from 'next/link';
import Image from 'next/image';
import type { Article } from '@/lib/types';
import { FORMAT_LABELS } from '@/lib/types';

export function Badge({ a }: { a: Article }) {
  const label = a.is_sponsored ? 'SPONSORED' : a.format ? FORMAT_LABELS[a.format] : a.category.toUpperCase();
  const cls = a.format === 'breaking' ? 'bg-alert text-white' : a.is_sponsored ? 'bg-[var(--line)]' : 'bg-gold text-ink';
  return <span className={`inline-block px-2 py-0.5 text-[11px] font-bold tracking-wider ${cls}`}>{label}</span>;
}
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });

export default function ArticleCard({ a, large = false }: { a: Article; large?: boolean }) {
  return (
    <article className="group">
      <Link href={`/article/${a.slug}`} className="block">
        <div className={`relative overflow-hidden bg-ink ${large ? 'aspect-[16/10]' : 'aspect-[3/2]'}`}>
          {a.featured_image_url
            ? <Image src={a.featured_image_url} alt={a.image_alt ?? a.title} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            : <div className="h-full grid place-items-center font-display text-5xl font-extrabold text-gold/80">TTR</div>}
        </div>
        <div className="mt-3 flex items-center gap-2"><Badge a={a} />{a.is_demo && <span className="text-[11px] text-[var(--muted)]">Sample content</span>}</div>
        <h3 className={`mt-2 font-display font-extrabold leading-tight group-hover:text-gold transition-colors ${large ? 'text-2xl' : 'text-lg'}`}>{a.title}</h3>
        {a.excerpt && <p className="mt-1 text-sm text-[var(--muted)] line-clamp-2">{a.excerpt}</p>}
        <p className="mt-2 text-xs text-[var(--muted)]">{a.author} · {fmtDate(a.published_at)} · {a.read_minutes} min read</p>
      </Link>
    </article>
  );
}
