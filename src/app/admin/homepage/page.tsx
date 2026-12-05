import { requireStaff } from '@/lib/admin';
import { saveHomepage } from '../actions';
import { btn } from '@/lib/ui';
export default async function HomepageManager() {
  const { sb } = await requireStaff('super_admin', 'editor');
  const { data } = await sb.from('articles').select('id,title,is_featured_hero,is_breaking,is_trending,is_editors_pick,categories(name)').eq('status', 'published').lte('published_at', new Date().toISOString()).order('published_at', { ascending: false }).limit(60);
  const rows = (data ?? []) as any[];
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Homepage manager</h1>
      <p className="text-sm text-[var(--muted)] mt-1">Pick the main story, the breaking-news ticker, trending and Editor&apos;s picks. Category sections fill automatically from each category&apos;s newest stories.</p>
      <form action={saveHomepage} className="mt-4">
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b border-[var(--line)]"><th className="py-2">Story</th><th>Main</th><th>Breaking</th><th>Trending</th><th>Pick</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id} className="border-b border-[var(--line)]"><td className="py-2 pr-2"><input type="hidden" name="ids" value={r.id} />{r.title} <span className="text-[var(--muted)]">({r.categories?.name ?? 'none'})</span></td>
              <td><input type="radio" name="hero" value={r.id} defaultChecked={r.is_featured_hero} aria-label={`Main story: ${r.title}`} /></td>
              <td><input type="checkbox" name="breaking" value={r.id} defaultChecked={r.is_breaking} aria-label={`Breaking: ${r.title}`} /></td>
              <td><input type="checkbox" name="trending" value={r.id} defaultChecked={r.is_trending} aria-label={`Trending: ${r.title}`} /></td>
              <td><input type="checkbox" name="pick" value={r.id} defaultChecked={r.is_editors_pick} aria-label={`Editor's pick: ${r.title}`} /></td></tr>))}</tbody></table>
          {rows.length === 0 && <p className="mt-4">Publish an article first.</p>}</div>
        {rows.length > 0 && <button className={`${btn} mt-4`}>Save homepage</button>}
      </form>
    </>
  );
}
