import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import Body from '@/components/Body';
import ArticleCard, { Badge, fmtDate } from '@/components/ArticleCard';
import { getArticleBySlug, getPublishedArticles, getCategories, getComments } from '@/lib/data';
import CommentForm from '@/components/CommentForm';
import { fmtDate as fd } from '@/components/ArticleCard';
import ViewTracker from '@/components/ViewTracker';

export const revalidate = 60;
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) return { title: 'Not found' };
  const title = a.seo_title || a.title, description = a.seo_description || a.excerpt || undefined;
  return { title, description, alternates: { canonical: `/article/${a.slug}` },
    robots: a.is_demo ? { index: false } : undefined,
    openGraph: { title, description, type: 'article', publishedTime: a.published_at, images: a.featured_image_url ? [a.featured_image_url] : undefined },
    twitter: { card: 'summary_large_image', title, description } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) notFound();
  const { articles } = await getPublishedArticles(200);
  const i = articles.findIndex((x) => x.id === a.id);
  const newer = i > 0 ? articles[i - 1] : null, older = i >= 0 && i < articles.length - 1 ? articles[i + 1] : null;
  const related = articles.filter((x) => x.category === a.category && x.id !== a.id).slice(0, 3);
  const catSlug = (await getCategories()).find((c) => c.name === a.category)?.slug;
  const comments = await getComments(a.id);
  const url = `${SITE}/article/${a.slug}`, enc = encodeURIComponent;
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title, datePublished: a.published_at, dateModified: a.updated_at ?? a.published_at,
    author: a.author === 'THE TREND ROOM' ? { '@type': 'Organization', name: a.author } : { '@type': 'Person', name: a.author }, publisher: { '@type': 'Organization', name: 'THE TREND ROOM' }, image: a.featured_image_url ? [a.featured_image_url] : undefined, mainEntityOfPage: url };

  return (
    <article className="mx-auto max-w-3xl px-4 mt-8">
      <ViewTracker slug={a.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb" className="text-sm text-[var(--muted)]">
        <Link href="/" className="hover:text-gold">Home</Link> / {catSlug ? <Link href={`/${catSlug}`} className="hover:text-gold">{a.category}</Link> : a.category}
      </nav>
      <div className="mt-4 flex gap-2 items-center"><Badge a={a} />{a.is_demo && <span className="text-xs text-[var(--muted)]">Sample content</span>}</div>
      <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold leading-tight">{a.title}</h1>
      {a.excerpt && <p className="mt-4 text-xl text-[var(--muted)]">{a.excerpt}</p>}
      <p className="mt-4 text-sm text-[var(--muted)]">By <strong>{a.author}</strong> · {fmtDate(a.published_at)}{a.updated_at && new Date(a.updated_at) > new Date(a.published_at) ? ` · Updated ${fmtDate(a.updated_at)}` : ''} · {a.read_minutes} min read</p>
      <p className="mt-2 text-sm text-[var(--muted)]">{(a.verified_view_count ?? 0).toLocaleString()} {(a.verified_view_count ?? 0) === 1 ? 'view' : 'views'}</p>
      {a.is_sponsored && <p className="mt-4 border border-[var(--line)] px-3 py-2 text-sm" role="note">Sponsored content: this article was paid for by a partner.</p>}
      {a.correction_note && <p className="mt-4 border-l-4 border-alert px-3 py-2 text-sm bg-[var(--card)]" role="note"><strong>Correction:</strong> {a.correction_note}</p>}
      {a.featured_image_url && <Image src={a.featured_image_url} alt={a.image_alt ?? a.title} width={1600} height={1000} priority className="mt-6 w-full h-auto" />}
      <div className="mt-8"><Body text={a.body} /></div>

      {a.tags.length > 0 && <ul className="mt-8 flex flex-wrap gap-2">{a.tags.map((t) => <li key={t} className="text-sm border border-[var(--line)] px-2 py-1">#{t}</li>)}</ul>}
      <div className="mt-6 flex flex-wrap gap-3 text-sm" aria-label="Share this article">
        <a className="underline hover:text-gold" target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://the-trend-room.netlify.app/article/${a.slug}`)}`}>Facebook</a>
<a className="underline hover:text-gold" target="_blank" rel="noopener noreferrer" href={`https://x.com/intent/tweet?url=${encodeURIComponent(`https://the-trend-room.netlify.app/article/${a.slug}`)}&text=${encodeURIComponent(a.title)}`}>X</a>
      </div>

      <nav aria-label="More articles" className="mt-10 grid gap-4 sm:grid-cols-2 border-t border-[var(--line)] pt-6">
        {older ? <Link href={`/article/${older.slug}`} className="hover:text-gold"><span className="text-xs text-[var(--muted)] block">Previous</span><span className="font-display font-bold">{older.title}</span></Link> : <span />}
        {newer && <Link href={`/article/${newer.slug}`} className="hover:text-gold sm:text-right"><span className="text-xs text-[var(--muted)] block">Next</span><span className="font-display font-bold">{newer.title}</span></Link>}
      </nav>
      {!a.is_demo && (
        <section className="mt-12" aria-labelledby="cm"><h2 id="cm" className="font-display text-2xl font-extrabold mb-4">Comments</h2>
          {comments.length === 0 && <p className="text-[var(--muted)] mb-4">No comments yet.</p>}
          <ul className="space-y-4 mb-6">{comments.map((c) => <li key={c.id} className="border-b border-[var(--line)] pb-3"><p className="text-sm font-bold">{c.name} <span className="font-normal text-[var(--muted)]">{fd(c.created_at)}</span></p><p className="whitespace-pre-line">{c.body}</p></li>)}</ul>
          <CommentForm articleId={a.id} /></section>
      )}
      {related.length > 0 && (
        <section className="mt-12" aria-labelledby="rel"><h2 id="rel" className="font-display text-2xl font-extrabold mb-4">Related stories</h2>
          <div className="grid gap-6 sm:grid-cols-3">{related.map((r) => <ArticleCard key={r.id} a={r} />)}</div></section>
      )}
    </article>
  );
}
