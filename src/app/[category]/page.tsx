import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleCard from '@/components/ArticleCard';
import { getByCategory, getCategories } from '@/lib/data';

export const revalidate = 60;
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const c = (await getCategories()).find((x) => x.slug === category);
  return c ? { title: c.name, description: c.blurb, alternates: { canonical: `/${c.slug}` } } : {};
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<{ page?: string }> }) {
  const { category } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1);
  const r = await getByCategory(category, page);
  if (!r) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 mt-10">
      <h1 className="font-display text-4xl md:text-5xl font-extrabold">{r.cat.name}</h1>
      <p className="mt-2 text-[var(--muted)] max-w-prose">{r.cat.blurb}</p>
      {r.items.length === 0
        ? <p className="mt-10">No stories here yet. Check back soon, or <Link className="underline" href="/contact">send us a tip</Link>.</p>
        : <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{r.items.map((a) => <ArticleCard key={a.id} a={a} />)}</div>}
      {r.pages > 1 && (
        <nav className="mt-10 flex justify-between text-sm" aria-label="Pagination">
          {page > 1 ? <Link className="underline" href={`/${r.cat.slug}?page=${page - 1}`}>Newer stories</Link> : <span />}
          <span>Page {page} of {r.pages}</span>
          {page < r.pages ? <Link className="underline" href={`/${r.cat.slug}?page=${page + 1}`}>Older stories</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
