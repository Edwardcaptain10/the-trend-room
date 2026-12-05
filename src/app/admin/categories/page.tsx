import { requireStaff } from '@/lib/admin';
import { createCategory, updateCategory, deleteCategory } from '../actions';
import { input, btn, btn2, btnDanger } from '@/lib/ui';
export default async function Categories() {
  const { sb } = await requireStaff('super_admin', 'editor');
  const { data } = await sb.from('categories').select('*').order('sort_order').order('name'); const cats = (data ?? []) as any[];
  const Parent = ({ cur, self }: { cur?: string | null; self?: string }) => <select name="parent_id" defaultValue={cur ?? ''} className={input} aria-label="Parent category"><option value="">No parent (top level)</option>{cats.filter((c) => c.id !== self).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>;
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Categories</h1>
      <form action={createCategory} className="mt-4 grid gap-2 md:grid-cols-[2fr_2fr_90px_auto_auto] items-center border border-[var(--line)] p-3">
        <input name="name" required placeholder="New category name" className={input} aria-label="New category name" /><Parent />
        <input name="sort_order" type="number" defaultValue={0} className={input} aria-label="Order" /><label className="text-sm"><input type="checkbox" name="show_in_nav" defaultChecked /> In menu</label><button className={btn}>Create</button>
      </form>
      <div className="mt-6 space-y-3">{cats.map((c) => (
        <div key={c.id} className="flex flex-wrap gap-2 items-center border-b border-[var(--line)] pb-3">
          <form action={updateCategory} className="grid gap-2 md:grid-cols-[2fr_2fr_90px_auto_auto] items-center flex-1">
            <input type="hidden" name="id" value={c.id} /><input name="name" defaultValue={c.name} className={input} aria-label="Name" /><Parent cur={c.parent_id} self={c.id} />
            <input name="sort_order" type="number" defaultValue={c.sort_order} className={input} aria-label="Order" /><label className="text-sm"><input type="checkbox" name="show_in_nav" defaultChecked={c.show_in_nav} /> In menu</label><button className={btn2}>Save</button>
          </form>
          <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><button className={btnDanger}>Delete</button></form>
        </div>))}</div>
    </>
  );
}
