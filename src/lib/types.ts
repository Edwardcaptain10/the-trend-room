export type Article = {
  id: string; title: string; slug: string; excerpt: string | null; featured_image_url: string | null;
  image_alt: string | null; category: string; format: string | null; author: string;
  published_at: string; is_breaking: boolean; is_trending: boolean; is_exclusive: boolean;
  is_editors_pick: boolean; is_sponsored: boolean; is_featured_hero: boolean; is_demo: boolean;
  view_count: number; read_minutes: number;
    verified_view_count?: number;
  legacy_view_count?: number;
};
export const FORMAT_LABELS: Record<string, string> = {
  breaking: 'TTR BREAKING', campus_watch: 'TTR CAMPUS WATCH', trend_alert: 'TTR TREND ALERT',
  exclusive: 'TTR EXCLUSIVE', interview: 'TTR INTERVIEW', weekly_recap: 'TTR WEEKLY RECAP', street_talk: 'TTR STREET TALK',
};
export type ArticleFull = Article & { body: string; tags: string[]; correction_note: string | null; updated_at: string | null; seo_title: string | null; seo_description: string | null };
export const CATEGORIES = [
  { name: 'Entertainment', slug: 'entertainment', blurb: 'Music, Nollywood, celebrity news, events and industry developments.' },
  { name: 'Campus', slug: 'campus', blurb: 'Universities, polytechnics, student life, achievements and opinions.' },
  { name: 'Trending', slug: 'trending', blurb: 'Viral stories, social conversations and emerging youth trends.' },
  { name: 'Exclusive', slug: 'exclusive', blurb: 'Original reports, special features and behind-the-scenes stories.' },
  { name: 'Interviews', slug: 'interviews', blurb: 'Conversations with entertainers, students, creators and entrepreneurs.' },
  { name: 'Culture', slug: 'culture', blurb: 'Youth culture, fashion, food, music culture and Nigerian creativity.' },
];
