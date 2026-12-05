import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/admin';
import { saveArticle } from '../../actions';
import ImageField from '@/components/admin/ImageField';
import BodyField from '@/components/admin/BodyField';
import { input, btn, btn2 } from '@/lib/ui';
import { FORMAT_LABELS } from '@/lib/types';

export default async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, user, profile } = await requireStaff();
  const isNew = id === 'new', isEditor = profile.role !== 'author';
  const [{ data: cats }, { data: people }] = await Promise.all([sb.from('categories').select('id,name').order('name'), sb.from('profiles').select('id,display_name,is_byline_only').order('is_byline_only', { ascending: false }).order('display_name')]);
  let a: any = {}, tags = '';
  if (!isNew) {
    const { data } = await sb.from('articles').select('*, article_tags(tags(name))').eq('id', id).maybeSingle();
    if (!data) notFound(); a = data; tags = (data.article_tags ?? []).map((t: any) => t.tags?.name).filter(Boolean).join(', ');
  }
  const locked = !isNew && !isEditor && (a.author_id !== user.id || a.status === 'published');
  const local = a.published_at ? new Date(new Date(a.published_at).getTime() + 3600e3).toISOString().slice(0, 16) : '';
  const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="text-sm block">{t}{children}</label>;
  return (
    <>
      <div className="flex items-center justify-between"><h1 className="font-display text-3xl font-extrabold">{isNew ? 'New article' : 'Edit article'}</h1>
        {!isNew && <Link href={`/admin/preview/${a.id}`} target="_blank" className={btn2}>Preview</Link>}</div>
      {locked ? <p className="mt-6">You can only edit your own drafts. Ask an editor to change this article.</p> : (
      <form action={saveArticle} className="mt-6 grid gap-5">
        <input type="hidden" name="id" value={isNew ? '' : a.id} />
        <L t="Headline"><input name="title" required maxLength={200} defaultValue={a.title} className={input} /></L>
        <L t="Short description (excerpt, max 300 characters)"><textarea name="excerpt" rows={2} maxLength={300} defaultValue={a.excerpt ?? ''} className={input} /></L>
        <ImageField name="featured_image_url" label="Featured image" defaultValue={a.featured_image_url ?? ''} />
        <L t="Image description (alt text, for accessibility and SEO)"><input name="image_alt" maxLength={200} defaultValue={a.image_alt ?? ''} className={input} /></L>
        <BodyField defaultValue={a.body ?? ''} />
        <div className="grid md:grid-cols-3 gap-4">
          <L t="Category"><select name="category_id" defaultValue={a.category_id ?? ''} className={input}><option value="">None</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></L>
          <L t="TTR format label"><select name="format" defaultValue={a.format ?? ''} className={input}><option value="">None</option>{Object.entries(FORMAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></L>
          {isEditor && <L t="Author (byline)"><select name="author_id" defaultValue={a.author_id ?? user.id} className={input}>{people?.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}</select><span className="block text-xs text-[var(--muted)] mt-1">Newsroom articles: THE TREND ROOM. Personal reports and interviews: the writer.</span></L>}
          <L t="Tags (comma separated)"><input name="tags" defaultValue={tags} className={input} /></L>
          <L t="Institution (campus stories)"><input name="institution" maxLength={120} defaultValue={a.institution ?? ''} className={input} /></L>
        </div>
        {isEditor && <fieldset className="border border-[var(--line)] p-3 flex flex-wrap gap-4 text-sm"><legend className="px-1">Placement and labels</legend>
          {([['is_breaking', 'Breaking news'], ['is_trending', 'Trending'], ['is_exclusive', 'Exclusive'], ['is_editors_pick', "Editor's pick"], ['is_sponsored', 'Sponsored (shows a label)']] as const).map(([k, l]) =>
            <label key={k}><input type="checkbox" name={k} defaultChecked={!!a[k]} /> {l}</label>)}</fieldset>}
        <details className="border border-[var(--line)] p-3"><summary className="cursor-pointer text-sm font-bold">SEO and corrections</summary>
          <div className="grid gap-3 mt-3">
            <L t="SEO title (max 70)"><input name="seo_title" maxLength={70} defaultValue={a.seo_title ?? ''} className={input} /></L>
            <L t="SEO description (max 200)"><textarea name="seo_description" maxLength={200} rows={2} defaultValue={a.seo_description ?? ''} className={input} /></L>
            <L t="Web address ending (leave blank to create from the headline)"><input name="slug" maxLength={80} defaultValue={a.slug ?? ''} className={input} /></L>
            <L t="Correction note (shows a visible correction label on the article)"><textarea name="correction_note" maxLength={500} rows={2} defaultValue={a.correction_note ?? ''} className={input} /></L>
          </div></details>
        {isEditor ? <>
          <L t="Publish date and time in Nigeria time (leave blank to publish now; a future time schedules it)"><input type="datetime-local" name="publish_at" defaultValue={local} className={input} /></L>
          <div className="flex flex-wrap gap-3"><button name="intent" value="publish" className={btn}>{a.status === 'published' ? 'Update published article' : 'Publish'}</button>
            <button name="intent" value="draft" className={btn2}>{a.status === 'published' ? 'Unpublish and save as draft' : 'Save draft'}</button></div>
        </> : <div><button name="intent" value="draft" className={btn}>Save draft</button><p className="text-sm text-[var(--muted)] mt-2">Authors save drafts. An editor reviews and publishes.</p></div>}
      </form>)}
    </>
  );
}
