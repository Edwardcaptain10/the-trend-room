import { requireStaff } from '@/lib/admin';
import { MediaUploader, ReplaceButton } from '@/components/admin/MediaTools';
import { deleteMedia, saveMediaAlt } from '../actions';
import { input, btn2, btnDanger } from '@/lib/ui';
export default async function Media({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { sb, profile } = await requireStaff();
  const sp = await searchParams;
  const term = (sp.q ?? '').replace(/[%_,()]/g, ' ').trim();
  let q = sb.from('media').select('*').order('created_at', { ascending: false }).limit(60);
  if (term) q = q.or(`path.ilike.%${term}%,alt.ilike.%${term}%`);
  const { data } = await q; const items = (data ?? []) as any[];
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Media library</h1>
      <p className="text-sm text-[var(--muted)] mt-1">Images up to 8 MB (JPG, PNG, WebP, GIF). Videos up to 50 MB (MP4, WebM).</p>
      <div className="mt-4"><MediaUploader /></div>
      <form className="mt-4"><label className="sr-only" htmlFor="q">Search media</label><input id="q" name="q" defaultValue={term} placeholder="Search by file name or description" className={`${input} max-w-sm`} /></form>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => (
          <div key={m.id} className="border border-[var(--line)] p-3 text-sm">
            {m.kind === 'video' ? <video src={m.url} controls className="w-full aspect-video bg-ink" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.url} alt={m.alt || ''} className="w-full aspect-video object-cover bg-ink" loading="lazy" />}
            <input readOnly value={m.url} className={`${input} mt-2 text-xs`} aria-label="File URL" />
            <form action={saveMediaAlt} className="mt-2 flex gap-2"><input type="hidden" name="id" value={m.id} /><input name="alt" defaultValue={m.alt ?? ''} placeholder="Description" className={input} /><button className={btn2}>Save</button></form>
            <div className="mt-2 flex items-center justify-between"><ReplaceButton path={m.path} kind={m.kind} />
              {profile.role !== 'author' && <form action={deleteMedia}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="path" value={m.path} /><button className={`${btnDanger} !py-1 text-xs`}>Delete</button></form>}</div>
          </div>))}
      </div>{items.length === 0 && <p className="mt-6">No files yet.</p>}
    </>
  );
}
