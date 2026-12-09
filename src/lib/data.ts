import { DEMO_ARTICLES } from './demo';
import { isConfigured, publicClient } from './supabase/server';
import type { Article } from './types';

type Row = any;
const toArticle = (r: Row): Article => ({
  id: r.id, title: r.title, slug: r.slug, excerpt: r.excerpt, featured_image_url: r.featured_image_url, image_alt: r.image_alt,
  category: r.categories?.name ?? 'General', format: r.format, author: r.profiles?.display_name ?? 'TTR Desk',
  published_at: r.published_at ?? r.updated_at, is_breaking: r.is_breaking, is_trending: r.is_trending, is_exclusive: r.is_exclusive,
  is_editors_pick: r.is_editors_pick, is_sponsored: r.is_sponsored, is_featured_hero: r.is_featured_hero, is_demo: r.is_demo,
  view_count: Number(r.view_count ?? 0), verified_view_count: Number(r.verified_view_count ?? 0), legacy_view_count: Number(r.legacy_view_count ?? 0), read_minutes: Math.max(1, Math.round((r.body?.split(/\s+/).length ?? 0) / 220)),
});

export async function getPublishedArticles(limit = 60): Promise<{ articles: Article[]; demo: boolean }> {
  if (!isConfigured()) return { articles: DEMO_ARTICLES, demo: true };
  const { data, error } = await publicClient()
    .from('articles').select('*, categories(name), profiles(display_name)')
    .eq('status', 'published').lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }).limit(limit);
  if (error || !data?.length) return { articles: DEMO_ARTICLES, demo: true };
  return { articles: data.map(toArticle), demo: false };
}

export async function getSiteSettings() {
  const fallback = { logo_url: '', footer_text: '', newsletter_heading: 'Get the pulse in your inbox.', newsletter_blurb: 'Entertainment, campus news and the conversations Nigeria is having, delivered to you.', seo_title: '', seo_description: '', contact: {} as Record<string, string>, name: 'THE TREND ROOM', tagline: "The Pulse of What's Happening.", subtagline: 'Informing Minds. Starting Conversations.', announcement: '', social: {} as Record<string, string> };
  if (!isConfigured()) return fallback;
  const { data } = await publicClient().from('site_settings').select('value').eq('key', 'site').maybeSingle();
  return { ...fallback, ...(data?.value ?? {}) };
}

import type { ArticleFull } from './types';
import { CATEGORIES } from './types';
export const PAGE_SIZE = 12;
const DEMO_BODY = '## This is sample content\nThis article is demonstration text so you can see the reading layout. It is not real news.\n\nOnce Supabase is connected, publish an article from the admin dashboard and this sample content disappears automatically.';

export async function getArticleBySlug(slug: string): Promise<ArticleFull | null> {
  if (!isConfigured()) {
    const a = DEMO_ARTICLES.find((x) => x.slug === slug);
    return a ? { ...a, body: DEMO_BODY, tags: ['sample'], correction_note: null, updated_at: null, seo_title: null, seo_description: null } : null;
  }
  const { data } = await publicClient().from('articles')
    .select('*, categories(name), profiles(display_name), article_tags(tags(name))')
    .eq('slug', slug).eq('status', 'published').lte('published_at', new Date().toISOString()).maybeSingle();
  if (!data) {
    const a = (await getPublishedArticles()).demo ? DEMO_ARTICLES.find((x) => x.slug === slug) : undefined;
    return a ? { ...a, body: DEMO_BODY, tags: ['sample'], correction_note: null, updated_at: null, seo_title: null, seo_description: null } : null;
  }
  return { ...toArticle(data), body: data.body, tags: (data.article_tags ?? []).map((t: Row) => t.tags?.name).filter(Boolean),
    correction_note: data.correction_note, updated_at: data.updated_at, seo_title: data.seo_title, seo_description: data.seo_description };
}

export type Cat = { id?: string; name: string; slug: string; blurb: string; parent_id: string | null; show_in_nav: boolean };
export async function getCategories(): Promise<Cat[]> {
  const fb = CATEGORIES.map((c) => ({ ...c, parent_id: null, show_in_nav: true }));
  if (!isConfigured()) return fb;
  const { data } = await publicClient().from('categories').select('*').order('sort_order').order('name');
  if (!data?.length) return fb;
  return data.map((c: Row) => ({ id: c.id, name: c.name, slug: c.slug, parent_id: c.parent_id, show_in_nav: c.show_in_nav, blurb: CATEGORIES.find((x) => x.slug === c.slug)?.blurb ?? '' }));
}
export const namesIn = (cats: Cat[], c: Cat) => [c.name, ...cats.filter((x) => x.parent_id && x.parent_id === c.id).map((x) => x.name)];
export async function getByCategory(slug: string, page = 1) {
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) return null;
  const names = namesIn(cats, cat);
  const { articles } = await getPublishedArticles(500);
  const all = articles.filter((a) => names.includes(a.category));
  const start = (page - 1) * PAGE_SIZE;
  return { cat, items: all.slice(start, start + PAGE_SIZE), total: all.length, pages: Math.max(1, Math.ceil(all.length / PAGE_SIZE)) };
}
export async function getComments(articleId: string) {
  if (!isConfigured() || articleId.startsWith('d')) return [] as { id: string; name: string; body: string; created_at: string }[];
  const { data } = await publicClient().from('comments').select('id,name,body,created_at').eq('article_id', articleId).eq('approved', true).order('created_at');
  return data ?? [];
}

export async function searchArticles(q: string): Promise<Article[]> {
  const term = q.replace(/[,()%_\\]/g, ' ').trim().toLowerCase();
  if (term.length < 2) return [];
  const { articles } = await getPublishedArticles(500);
  return articles.filter((a) => `${a.title} ${a.excerpt ?? ''}`.toLowerCase().includes(term)).slice(0, 30);
}

export async function incrementViews(id: string) {
  if (!isConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY || id.startsWith('d')) return;
  const { serviceClient } = await import('./supabase/server');
  await serviceClient().rpc('increment_views', { article_id: id });
}
