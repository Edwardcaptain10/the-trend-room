import type { MetadataRoute } from 'next';
import { getPublishedArticles, getCategories } from '@/lib/data';
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { articles, demo } = await getPublishedArticles(1000);
  const cats = await getCategories();
  return [
    { url: SITE }, { url: `${SITE}/about` }, { url: `${SITE}/contact` }, { url: `${SITE}/editorial-standards` },
    ...cats.map((c) => ({ url: `${SITE}/${c.slug}` })),
    ...(demo ? [] : articles.map((a) => ({ url: `${SITE}/article/${a.slug}`, lastModified: a.published_at }))),
  ];
}
