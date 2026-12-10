import Link from 'next/link';
import { requireStaff } from '@/lib/admin';
export default async function Dashboard() {
  const { sb, profile } = await requireStaff();
  const now = new Date().toISOString();
  const [pub, draft, all, recent] = await Promise.all([
    sb.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'published').lte('published_at', now),
    sb.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    sb.from('articles').select('id,title,slug,verified_view_count,legacy_view_count,categories(name)').eq('status', 'published').order('verified_view_count', { ascending: false }).limit(500),
    sb.from('articles').select('id,title,status,updated_at').order('updated_at', { ascending: false }).limit(8),
  ]);
  const rows = (all.data ?? []) as any[];
  const total = rows.reduce((s, r) => s + Number(r.verified_view_count), 0);
  const legacyTotal = rows.reduce((s, r) => s + Number(r.legacy_view_count ?? 0), 0);
  const byCat: Record<string, number> = {};
  rows.forEach((r) => { const c = r.categories?.name ?? 'Uncategorised'; byCat[c] = (byCat[c] ?? 0) + Number(r.verified_view_count); });
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const Stat = ({ l, v }: { l: string; v: number }) => <div className="border border-[var(--line)] p-4"><p className="text-3xl font-display font-extrabold">{v.toLocaleString()}</p><p className="text-sm text-[var(--muted)]">{l}</p></div>;
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Welcome, {profile.display_name}</h1>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4"><Stat l="Published articles" v={pub.count ?? 0} /><Stat l="Drafts" v={draft.count ?? 0} /><Stat l="Verified visitor views" v={total} /></div>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4"><Stat l="Earlier views (unverified, kept separately)" v={legacyTotal} /></div>
<p className="text-xs text-[var(--muted)] mt-2">Verified views count real visitors only: not logged-in staff, drafts, previews or known bots, and repeat visits within 30 minutes are ignored. Earlier views were recorded before this system existed, cannot be verified, and are kept separately.</p>
      <div className="mt-8 grid md:grid-cols-3 gap-8">
        <section><h2 className="font-bold mb-2">Most-read articles</h2><ol className="list-decimal pl-5 space-y-1 text-sm">{rows.slice(0, 5).map((r) => <li key={r.id}>{r.title} <span className="text-[var(--muted)]">({r.verified_view_count})</span></li>)}</ol></section>
        <section><h2 className="font-bold mb-2">Popular categories</h2><ul className="space-y-1 text-sm">{cats.map(([c, v]) => <li key={c}>{c} <span className="text-[var(--muted)]">({v} views)</span></li>)}</ul></section>
        <section><h2 className="font-bold mb-2">Recent activity</h2><ul className="space-y-1 text-sm">{(recent.data ?? []).map((r: any) => <li key={r.id}><Link className="underline" href={`/admin/articles/${r.id}`}>{r.title}</Link> <span className="text-[var(--muted)]">({r.status})</span></li>)}</ul></section>
      </div>
      <Link href="/admin/articles/new" className="inline-block mt-8 px-4 py-2 bg-gold text-ink font-bold">Write a new article</Link>
    </>
  );
}
