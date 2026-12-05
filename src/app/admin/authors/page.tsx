import { requireStaff } from '@/lib/admin';
import { createAuthor, createByline, updateAuthor, removeAuthor } from '../actions';
import { input, btn, btn2, btnDanger } from '@/lib/ui';
export default async function Authors() {
  const { sb, user } = await requireStaff('super_admin');
  const { data } = await sb.from('profiles').select('*').order('is_byline_only', { ascending: false }).order('display_name'); const people = (data ?? []) as any[];
  const Roles = ({ cur }: { cur?: string }) => <select name="role" defaultValue={cur ?? 'author'} className={input} aria-label="Role"><option value="author">Author</option><option value="editor">Editor</option><option value="super_admin">Super Admin</option></select>;
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Authors and bylines</h1>
      <p className="text-sm text-[var(--muted)] mt-1">A byline is the name shown under a headline. Use THE TREND ROOM for newsroom articles, and a person&apos;s name when they personally wrote the piece.</p>

      <h2 className="mt-6 font-bold">Add a byline (no login)</h2>
      <form action={createByline} className="mt-2 grid gap-2 md:grid-cols-4 items-end border border-[var(--line)] p-3">
        <label className="text-sm">Display name<input name="display_name" required maxLength={80} className={input} /></label>
        <label className="text-sm">Short bio<input name="bio" maxLength={500} className={input} /></label>
        <label className="text-sm">Photo link (https://)<input name="avatar_url" className={input} /></label>
        <button className={btn}>Add byline</button>
      </form>

      <h2 className="mt-8 font-bold">Create a staff login account</h2>
      <form action={createAuthor} className="mt-2 grid gap-2 md:grid-cols-5 items-end border border-[var(--line)] p-3">
        <label className="text-sm">Name<input name="display_name" required className={input} /></label><label className="text-sm">Email<input name="email" type="email" required className={input} /></label>
        <label className="text-sm">Temporary password (12+ characters)<input name="password" type="password" minLength={12} required autoComplete="new-password" className={input} /></label><label className="text-sm">Role<Roles /></label><button className={btn}>Create account</button>
      </form>

      <h2 className="mt-8 font-bold">All authors</h2>
      <div className="mt-3 space-y-4">{people.map((p) => (
        <div key={p.id} className="border-b border-[var(--line)] pb-4 flex flex-wrap gap-2">
          <form action={updateAuthor} className="grid gap-2 md:grid-cols-4 flex-1 items-end"><input type="hidden" name="id" value={p.id} />
            <label className="text-sm">Name<input name="display_name" defaultValue={p.display_name} className={input} /></label>
            <div className="text-sm">Type{p.is_byline_only ? <p className="py-2">Byline only (no login)</p> : p.id === user.id ? <input disabled value="You (cannot change own role)" className={input} /> : <Roles cur={p.role} />}</div>
            <label className="text-sm">Photo link<input name="avatar_url" defaultValue={p.avatar_url ?? ''} className={input} /></label>
            <label className="text-sm md:col-span-3">Bio<input name="bio" maxLength={500} defaultValue={p.bio ?? ''} className={input} /></label><button className={btn2}>Save</button></form>
          {p.id !== user.id && <form action={removeAuthor}><input type="hidden" name="id" value={p.id} /><button className={btnDanger}>Remove</button></form>}
        </div>))}</div>
    </>
  );
}
