import type { Metadata } from 'next';
import ArticleCard from '@/components/ArticleCard';
import { searchArticles } from '@/lib/data';
export const metadata: Metadata = { title: 'Search', robots: { index: false } };
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').slice(0, 80);
  const results = await searchArticles(q);
  return (
    <div className="mx-auto max-w-6xl px-4 mt-10">
      <h1 className="font-display text-4xl font-extrabold">Search</h1>
      <form action="/search" className="mt-4 flex gap-2 max-w-xl">
        <label htmlFor="q" className="sr-only">Search stories</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search stories" className="flex-1 px-4 py-3 border border-[var(--line)] bg-[var(--card)]" />
        <button className="px-6 py-3 bg-ink text-ivory dark:bg-gold dark:text-ink font-bold">Search</button>
      </form>
      {q && <p className="mt-6 text-sm text-[var(--muted)]">{results.length} result{results.length === 1 ? '' : 's'} for &quot;{q}&quot;</p>}
      {q.length >= 2 && results.length === 0 && <p className="mt-4">Nothing matched. Try a shorter or different word.</p>}
      <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{results.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
    </div>
  );
}
