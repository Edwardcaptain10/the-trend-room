import Link from 'next/link';
import { requireStaff } from '@/lib/admin';
import { deleteArticle } from '../actions';
import { btnDanger } from '@/lib/ui';
export default async function Articles({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { sb, profile } = await requireStaff();
  const sp = await searchParams;
  let q = sb.from('articles').select('id,title,status,published_at,updated_at,profiles(display_name),categories(name)').order('updated_at', { ascending: false }).limit(100);
  const term = (sp.q ?? '').replace(/[%_,()]/g, ' ').trim();
  if (term) q = q.ilike('title', `%${term}%`);
  const { data } = await q; const rows = (data ?? []) as any[];
  const label = (r: any) => r.status === 'draft' ? 'Draft' : new Date(r.published_at) > new Date() ? 'Scheduled' : 'Published';
  return (
    <>
      <div className="flex items-center justify-between"><h1 className="font-display text-3xl font-extrabold">Articles</h1><Link href="/admin/articles/new" className="px-4 py-2 bg-gold text-ink font-bold">New article</Link></div>
      <form className="mt-4"><label className="sr-only" htmlFor="q">Search articles</label><input id="q" name="q" defaultValue={term} placeholder="Search by title" className="px-3 py-2 border border-[var(--line)] bg-[var(--card)] w-full max-w-sm" /></form>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b border-[var(--line)]"><th className="py-2">Title</th><th>Status</th><th>Category</th><th>Author</th><th></th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id} className="border-b border-[var(--line)]"><td className="py-2 pr-2"><Link className="underline" href={`/admin/articles/${r.id}`}>{r.title}</Link></td><td>{label(r)}</td><td>{r.categories?.name ?? '-'}</td><td>{r.profiles?.display_name ?? '-'}</td>
            <td className="text-right">{profile.role !== 'author' && <form action={deleteArticle}><input type="hidden" name="id" value={r.id} /><button className={`${btnDanger} !py-1 text-xs`}>Delete</button></form>}</td></tr>))}
        </tbody></table>{rows.length === 0 && <p className="mt-4">No articles yet.</p>}</div>
    </>
  );
}
