import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { isConfigured, serviceClient } from '@/lib/supabase/server';
import { serverClient } from '@/lib/supabase/ssr';

export const dynamic = 'force-dynamic';

const BOT =
  /bot|crawl|spider|slurp|scrape|fetch|monitor|uptime|preview|lighthouse|headless|phantom|selenium|puppeteer|playwright|curl|wget|python|java\/|go-http|axios|okhttp|libwww|httpclient|facebookexternalhit|whatsapp|telegram|discord/i;

function clientIp(req: NextRequest) {
  return (
    req.headers.get('x-nf-client-connection-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}

export async function POST(req: NextRequest) {
  // Always answer the same way so the endpoint reveals nothing to attackers
  const done = () => NextResponse.json({ ok: true });
  try {
    if (!isConfigured()) return done();

    // 1. Only accept requests coming from this website
    const origin = req.headers.get('origin');
    if (!origin) return done();
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      return done();
    }
    const siteHost = (() => {
      try {
        return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? '').host;
      } catch {
        return '';
      }
    })();
    const allowed = [req.headers.get('host'), req.headers.get('x-forwarded-host'), siteHost].filter(Boolean);
    if (!allowed.includes(originHost)) return done();

    // 2. Ignore bots and crawlers
    const ua = req.headers.get('user-agent') ?? '';
    if (ua.length < 20 || BOT.test(ua)) return done();

    // 3. Never count anyone logged in (admins, editors, authors)
    const sb = await serverClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (user) return done();

    // 4. Validate input
    const body = await req.json().catch(() => null);
    const slug = typeof body?.slug === 'string' ? body.slug.trim() : '';
    if (!slug || slug.length > 200) return NextResponse.json({ ok: false }, { status: 400 });

    // 5. Only published articles can be counted
    const db = serviceClient();
    const { data: article } = await db
      .from('articles')
      .select('id')
      .eq('slug', slug)
      .eq('status', 'published')
      .lte('published_at', new Date().toISOString())
      .maybeSingle();
    if (!article) return done();

    // 6. Anonymous visitor fingerprint (changes daily, the IP address is never stored)
    const day = new Date().toISOString().slice(0, 10);
    const visitor = createHash('sha256')
      .update(`${process.env.VIEW_SALT ?? 'ttr'}|${clientIp(req)}|${ua}|${day}`)
      .digest('hex');

    // The database applies the 30-minute duplicate rule and the rate limit
    await db.rpc('record_article_view', { p_article_id: article.id, p_visitor_hash: visitor });
    return done();
  } catch (e) {
    console.error('view tracking error', e);
    return done();
  }
}