import Link from 'next/link';
import ArticleCard, { Badge, fmtDate } from '@/components/ArticleCard';
import NewsletterForm from '@/components/NewsletterForm';
import { getPublishedArticles, getCategories, getSiteSettings, namesIn } from '@/lib/data';
import type { Article } from '@/lib/types';
import ShareButtons from '@/components/ShareButtons';

export const revalidate = 60;

function Section({ title, href, items }: { title: string; href: string; items: Article[] }) {
  if (!items.length) return null;
  return (
    <section className="mt-14" aria-labelledby={`h-${href}`}>
      <div className="flex items-end justify-between border-b-2 border-ink dark:border-ivory pb-2 mb-6">
        <h2 id={`h-${href}`} className="font-display text-2xl font-extrabold">{title}</h2>
        <Link href={href} className="text-sm hover:text-gold">See all</Link>
      </div>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{items.slice(0, 3).map((a) => <ArticleCard key={a.id} a={a} />)}</div>
    </section>
  );
}

export default async function Home() {
  const { articles, demo } = await getPublishedArticles();
  const cats = await getCategories();
  const site = await getSiteSettings();
  const hero = articles.find((a) => a.is_featured_hero) ?? articles[0];
  const rest = articles.filter((a) => a.id !== hero.id);
  const breaking = articles.filter((a) => a.is_breaking);
  const mostRead = [...articles].sort((a, b) => b.view_count - a.view_count).slice(0, 5);

  return (
    <>
      {breaking.length > 0 && (
        <div className="bg-alert text-white overflow-hidden" role="region" aria-label="Breaking news">
          <div className="mx-auto max-w-6xl flex items-center">
            <span className="shrink-0 bg-ink px-3 py-2 text-xs font-bold tracking-widest">BREAKING</span>
            <div className="overflow-hidden flex-1"><div className="ticker flex w-max whitespace-nowrap">
              {[...breaking, ...breaking].map((a, i) => <Link key={i} href={`/article/${a.slug}`} className="px-6 py-2 text-sm">{a.title}</Link>)}
            </div></div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4">
        {demo && <p className="mt-4 border border-gold/60 text-sm px-3 py-2" role="note">Demonstration mode: these are sample articles. Connect Supabase and publish a real article to replace them.</p>}

        <section className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]" aria-label="Top story">
          <ArticleCard a={hero} large />
          <aside aria-label="Editor's picks">
            <h2 className="font-display text-xl font-extrabold border-b-2 border-gold pb-2">Editor&apos;s picks</h2>
            <ul className="divide-y divide-[var(--line)]">
              {(rest.filter((a) => a.is_editors_pick).length ? rest.filter((a) => a.is_editors_pick) : rest).slice(0, 4).map((a) => (
                <li key={a.id} className="py-4"><Badge a={a} /><Link href={`/article/${a.slug}`} className="block mt-1 font-display font-bold leading-snug hover:text-gold">{a.title}</Link><p className="text-xs text-[var(--muted)] mt-1">{fmtDate(a.published_at)}</p></li>
              ))}
            </ul>
          </aside>
        </section>

        {cats.filter((c) => c.show_in_nav && !c.parent_id).map((c) => (
          <Section key={c.slug} title={c.name} href={`/${c.slug}`} items={rest.filter((a) => namesIn(cats, c).includes(a.category))} />
        ))}

        <section className="mt-14" aria-labelledby="most-read">
          <h2 id="most-read" className="font-display text-2xl font-extrabold border-b-2 border-ink dark:border-ivory pb-2 mb-4">Most read</h2>
          <ol className="grid gap-3 md:grid-cols-2 list-decimal pl-6">
            {mostRead.map((a) => <li key={a.id}><Link href={`/article/${a.slug}`} className="font-display font-bold hover:text-gold">{a.title}</Link></li>)}
          </ol>
        </section>

        <section className="mt-16 bg-ink text-ivory p-8 md:p-12" aria-labelledby="nl">
          <h2 id="nl" className="font-display text-3xl font-extrabold">{site.newsletter_heading}</h2>
          <p className="mt-2 text-ivory/70 max-w-prose">{site.newsletter_blurb}</p>
          <div className="mt-6 max-w-lg"><NewsletterForm /></div>
        </section>
      </div>
    </>
  );
}
