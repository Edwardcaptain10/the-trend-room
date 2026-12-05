import { requireStaff } from '@/lib/admin';
import { moderateComment } from '../actions';
import { btn2, btnDanger } from '@/lib/ui';
export default async function Comments() {
  const { sb } = await requireStaff('super_admin', 'editor');
  const { data } = await sb.from('comments').select('*, articles(title)').order('created_at', { ascending: false }).limit(100); const rows = (data ?? []) as any[];
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Comments</h1>
      <p className="text-sm text-[var(--muted)]">New comments stay hidden until you approve them.</p>
      <ul className="mt-4 space-y-4">{rows.map((c) => (
        <li key={c.id} className="border border-[var(--line)] p-3"><p className="text-xs text-[var(--muted)]">{c.approved ? 'Approved' : 'Waiting for approval'} · on {c.articles?.title}</p><p className="font-bold">{c.name}</p><p className="whitespace-pre-line">{c.body}</p>
          <form action={moderateComment} className="mt-2 flex gap-2"><input type="hidden" name="id" value={c.id} />
            {!c.approved && <button name="do" value="approve" className={btn2}>Approve</button>}<button name="do" value="delete" className={btnDanger}>Delete</button></form></li>))}</ul>
      {rows.length === 0 && <p className="mt-4">No comments yet.</p>}
    </>
  );
}
