import type { Article } from './types';
// Fictional demonstration content. Shown ONLY when Supabase is not configured or has no published articles.
const d = (n: number) => new Date(Date.now() - n * 36e5).toISOString();
const base = { image_alt: null, featured_image_url: null, is_breaking: false, is_trending: false, is_exclusive: false, is_editors_pick: false, is_sponsored: false, is_featured_hero: false, is_demo: true, view_count: 0, read_minutes: 4 };
export const DEMO_ARTICLES: Article[] = [
  { ...base, id: 'd1', slug: 'sample-hero-story', title: 'Sample story: The headline that anchors the front page', excerpt: 'Demonstration content. Replace this from the admin dashboard before launch.', category: 'Exclusive', format: 'exclusive', author: 'TTR Desk', published_at: d(2), is_featured_hero: true, is_exclusive: true },
  { ...base, id: 'd2', slug: 'sample-breaking', title: 'Sample breaking-news headline appears in the ticker', excerpt: 'Demonstration content.', category: 'Trending', format: 'breaking', author: 'TTR Desk', published_at: d(1), is_breaking: true },
  { ...base, id: 'd3', slug: 'sample-ent-1', title: 'Sample entertainment story about a fictional album rollout', excerpt: 'Demonstration content for the Entertainment section.', category: 'Entertainment', format: null, author: 'Sample Writer', published_at: d(5) },
  { ...base, id: 'd4', slug: 'sample-ent-2', title: 'Sample Nollywood feature on a fictional film premiere', excerpt: 'Demonstration content for the Entertainment section.', category: 'Entertainment', format: null, author: 'Sample Writer', published_at: d(9) },
  { ...base, id: 'd5', slug: 'sample-campus-1', title: 'Sample campus update from a fictional university', excerpt: 'Demonstration content for Campus Watch.', category: 'Campus', format: 'campus_watch', author: 'Sample Correspondent', published_at: d(6) },
  { ...base, id: 'd6', slug: 'sample-campus-2', title: 'Sample student achievement spotlight', excerpt: 'Demonstration content for Campus.', category: 'Campus', format: 'campus_watch', author: 'Sample Correspondent', published_at: d(12) },
  { ...base, id: 'd7', slug: 'sample-trend-1', title: 'Sample trend alert: a fictional online conversation explained', excerpt: 'Demonstration content for Trending.', category: 'Trending', format: 'trend_alert', author: 'TTR Desk', published_at: d(4), is_trending: true },
  { ...base, id: 'd8', slug: 'sample-interview', title: 'Sample interview with a fictional creator', excerpt: 'Demonstration content for Interviews.', category: 'Interviews', format: 'interview', author: 'Sample Writer', published_at: d(20), is_editors_pick: true },
  { ...base, id: 'd9', slug: 'sample-culture', title: 'Sample culture piece on fictional street fashion', excerpt: 'Demonstration content for Culture.', category: 'Culture', format: null, author: 'Sample Writer', published_at: d(30), is_editors_pick: true },
];
