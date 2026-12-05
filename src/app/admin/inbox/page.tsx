import { requireStaff } from '@/lib/admin';
import { deleteMessage } from '../actions';
import { btnDanger } from '@/lib/ui';
export default async function Inbox() {
  const { sb } = await requireStaff('super_admin', 'editor');
  const [m, s] = await Promise.all([sb.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(100), sb.from('subscribers').select('id', { count: 'exact', head: true })]);
  const rows = (m.data ?? []) as any[];
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Inbox</h1>
      <p className="mt-2">{s.count ?? 0} newsletter subscribers. <a className="underline" href="/admin/export">Download the list (CSV)</a></p>
      <h2 className="mt-6 font-bold">Messages and story submissions</h2>
      <ul className="mt-3 space-y-4">{rows.map((r) => (
        <li key={r.id} className="border border-[var(--line)] p-3"><p className="text-xs text-[var(--muted)]">{r.topic} · {new Date(r.created_at).toLocaleString('en-NG')}</p><p><strong>{r.name}</strong> <a className="underline" href={`mailto:${r.email}`}>{r.email}</a></p><p className="whitespace-pre-line mt-1">{r.message}</p>
          <form action={deleteMessage} className="mt-2"><input type="hidden" name="id" value={r.id} /><button className={`${btnDanger} !py-1 text-xs`}>Delete</button></form></li>))}</ul>
      {rows.length === 0 && <p className="mt-3">No messages yet.</p>}
    </>
  );
}
