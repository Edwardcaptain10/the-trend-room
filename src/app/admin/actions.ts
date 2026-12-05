'use server';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { go, requireStaff } from '@/lib/admin';
import { serverClient } from '@/lib/supabase/ssr';
import { serviceClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/ui';

const n = (v?: string | null) => (v && v.trim() ? v.trim() : null);
const refresh = () => revalidatePath('/', 'layout');
const str = (f: FormData, k: string) => String(f.get(k) ?? '');

// ---------- auth ----------
export async function login(f: FormData) {
  const sb = await serverClient();
  const { error } = await sb.auth.signInWithPassword({ email: str(f, 'email').trim(), password: str(f, 'password') });
  if (error) go('/admin/login', 'Wrong email or password.', true);
  redirect('/admin');
}
export async function logout() { await (await serverClient()).auth.signOut(); redirect('/admin/login'); }

// ---------- articles ----------
const FORMATS = ['', 'breaking', 'campus_watch', 'trend_alert', 'exclusive', 'interview', 'weekly_recap', 'street_talk'] as const;
const ArticleSchema = z.object({
  title: z.string().trim().min(3, 'Title is too short').max(200),
  slug: z.string().trim().max(80).optional(), excerpt: z.string().trim().max(300).optional(),
  body: z.string().max(100000),
  category_id: z.string().uuid().or(z.literal('')).optional(), author_id: z.string().uuid().or(z.literal('')).optional(),
  format: z.enum(FORMATS).optional(),
  featured_image_url: z.string().url().startsWith('https://').or(z.literal('')).optional(),
  image_alt: z.string().max(200).optional(), institution: z.string().max(120).optional(),
  seo_title: z.string().max(70).optional(), seo_description: z.string().max(200).optional(),
  correction_note: z.string().max(500).optional(), tags: z.string().max(300).optional(),
  intent: z.enum(['draft', 'publish']), publish_at: z.string().optional(),
});

export async function saveArticle(f: FormData) {
  const { sb, user, profile } = await requireStaff();
  const id = str(f, 'id');
  const back = id ? `/admin/articles/${id}` : '/admin/articles/new';
  const p = ArticleSchema.safeParse(Object.fromEntries(f));
  if (!p.success) go(back, p.error.issues[0].message, true);
  const d = p.data!;
  const isEditor = profile.role !== 'author';
  const row: Record<string, unknown> = {
    title: d.title, excerpt: n(d.excerpt), body: d.body.replace(/\r\n?/g, '\n'), category_id: n(d.category_id), format: n(d.format),
    featured_image_url: n(d.featured_image_url), image_alt: n(d.image_alt), institution: n(d.institution),
    seo_title: n(d.seo_title), seo_description: n(d.seo_description), correction_note: n(d.correction_note), updated_at: new Date().toISOString(),
  };
  let existing: { published_at: string | null; author_id: string | null } | null = null;
  if (id) existing = (await sb.from('articles').select('published_at, author_id').eq('id', id).maybeSingle()).data;
  if (isEditor) {
    row.author_id = n(d.author_id) ?? existing?.author_id ?? user.id;
    for (const k of ['is_breaking', 'is_trending', 'is_exclusive', 'is_editors_pick', 'is_sponsored']) row[k] = f.get(k) === 'on';
  } else if (!id) row.author_id = user.id;
  if (isEditor && d.intent === 'publish') {
    row.status = 'published';
    // Nigeria is UTC+1 all year, so a scheduled time typed in the form is read as WAT.
    row.published_at = d.publish_at ? new Date(`${d.publish_at}:00+01:00`).toISOString() : existing?.published_at ?? new Date().toISOString();
  } else row.status = 'draft';

  const baseSlug = slugify(n(d.slug) ?? d.title);
  let savedId = id;
  for (let attempt = 0; attempt < 3; attempt++) {
    row.slug = attempt ? `${baseSlug}-${Math.random().toString(36).slice(2, 6)}` : baseSlug;
    const res = id ? await sb.from('articles').update(row).eq('id', id).select('id') : await sb.from('articles').insert(row).select('id');
    if (!res.error) { savedId = res.data?.[0]?.id ?? id; if (!savedId) go(back, 'You are not allowed to edit this article.', true); break; }
    if (res.error.code !== '23505' || attempt === 2) go(back, 'Could not save: ' + res.error.message, true);
  }
  // tags
  const names = [...new Set((d.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean).map((t) => t.slice(0, 30)))].slice(0, 10);
  await sb.from('article_tags').delete().eq('article_id', savedId);
  if (names.length) {
    await sb.from('tags').upsert(names.map((name) => ({ name, slug: slugify(name) })), { onConflict: 'slug', ignoreDuplicates: true });
    const { data: tg } = await sb.from('tags').select('id').in('slug', names.map(slugify));
    if (tg?.length) await sb.from('article_tags').insert(tg.map((t) => ({ article_id: savedId, tag_id: t.id })));
  }
  refresh();
  const msg = d.intent === 'publish' && isEditor ? 'Published.' : isEditor ? 'Saved as draft.' : 'Draft saved. An editor will review and publish it.';
  go(`/admin/articles/${savedId}`, msg);
}
export async function deleteArticle(f: FormData) {
  const { sb } = await requireStaff();
  const { error } = await sb.from('articles').delete().eq('id', str(f, 'id'));
  refresh();
  if (error) go('/admin/articles', 'Could not delete: ' + error.message, true);
  go('/admin/articles', 'Article deleted.');
}

// ---------- media ----------
export async function deleteMedia(f: FormData) {
  const { sb } = await requireStaff('super_admin', 'editor');
  await sb.storage.from('media').remove([str(f, 'path')]);
  const { error } = await sb.from('media').delete().eq('id', str(f, 'id'));
  go('/admin/media', error ? error.message : 'File deleted.', !!error);
}
export async function saveMediaAlt(f: FormData) {
  const { sb } = await requireStaff();
  await sb.from('media').update({ alt: str(f, 'alt').slice(0, 200) }).eq('id', str(f, 'id'));
  go('/admin/media', 'Description saved.');
}

// ---------- categories ----------
export async function createCategory(f: FormData) {
  const { sb } = await requireStaff('super_admin', 'editor');
  const name = str(f, 'name').trim().slice(0, 60);
  if (name.length < 2) go('/admin/categories', 'Enter a category name.', true);
  const { error } = await sb.from('categories').insert({ name, slug: slugify(name), parent_id: n(str(f, 'parent_id')), show_in_nav: f.get('show_in_nav') === 'on', sort_order: Number(f.get('sort_order')) || 0 });
  refresh(); go('/admin/categories', error ? 'Could not create: ' + error.message : 'Category created.', !!error);
}
export async function updateCategory(f: FormData) {
  const { sb } = await requireStaff('super_admin', 'editor');
  const id = str(f, 'id'), parent = n(str(f, 'parent_id'));
  if (parent === id) go('/admin/categories', 'A category cannot be its own parent.', true);
  const { error } = await sb.from('categories').update({ name: str(f, 'name').trim().slice(0, 60), parent_id: parent, show_in_nav: f.get('show_in_nav') === 'on', sort_order: Number(f.get('sort_order')) || 0 }).eq('id', id);
  refresh(); go('/admin/categories', error ? error.message : 'Category updated. Its web address stays the same.', !!error);
}
export async function deleteCategory(f: FormData) {
  const { sb } = await requireStaff('super_admin', 'editor');
  const { error } = await sb.from('categories').delete().eq('id', str(f, 'id'));
  refresh(); go('/admin/categories', error ? error.message : 'Category deleted. Its articles are now uncategorised.', !!error);
}

// ---------- homepage ----------
export async function saveHomepage(f: FormData) {
  const { sb } = await requireStaff('super_admin', 'editor');
  const ids = f.getAll('ids').map(String), hero = str(f, 'hero');
  const set = (k: string) => new Set(f.getAll(k).map(String));
  const br = set('breaking'), tr = set('trending'), pk = set('pick');
  const results = await Promise.all(ids.map((id) => sb.from('articles').update({ is_featured_hero: id === hero, is_breaking: br.has(id), is_trending: tr.has(id), is_editors_pick: pk.has(id) }).eq('id', id)));
  const bad = results.find((r) => r.error);
  refresh(); go('/admin/homepage', bad?.error ? bad.error.message : 'Homepage updated.', !!bad?.error);
}

// ---------- comments / inbox ----------
export async function moderateComment(f: FormData) {
  const { sb } = await requireStaff('super_admin', 'editor');
  const id = str(f, 'id');
  if (str(f, 'do') === 'approve') await sb.from('comments').update({ approved: true }).eq('id', id);
  else await sb.from('comments').delete().eq('id', id);
  refresh(); go('/admin/comments', str(f, 'do') === 'approve' ? 'Comment approved.' : 'Comment deleted.');
}
export async function deleteMessage(f: FormData) {
  const { sb } = await requireStaff('super_admin', 'editor');
  await sb.from('contact_messages').delete().eq('id', str(f, 'id'));
  go('/admin/inbox', 'Message deleted.');
}

// ---------- authors ----------
export async function createAuthor(f: FormData) {
  const { profile } = await requireStaff('super_admin');
  const p = z.object({ email: z.string().trim().email(), password: z.string().min(12, 'Password must be at least 12 characters'), display_name: z.string().trim().min(2).max(80), role: z.enum(['super_admin', 'editor', 'author']) }).safeParse(Object.fromEntries(f));
  if (!p.success) go('/admin/authors', p.error.issues[0].message, true);
  const d = p.data!;
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) go('/admin/authors', 'SUPABASE_SERVICE_ROLE_KEY is missing on the server.', true);
  const admin = serviceClient();
  const { data, error } = await admin.auth.admin.createUser({ email: d.email, password: d.password, email_confirm: true });
  if (error || !data.user) go('/admin/authors', error?.message ?? 'Could not create user.', true);
  const { error: e2 } = await admin.from('profiles').insert({ id: data.user!.id, display_name: d.display_name, role: d.role });
  void profile;
  go('/admin/authors', e2 ? e2.message : `Account created for ${d.email}. Share the password securely and ask them to keep it private.`, !!e2);
}
export async function updateAuthor(f: FormData) {
  const { sb, user } = await requireStaff('super_admin');
  const id = str(f, 'id');
  const upd: Record<string, unknown> = { display_name: str(f, 'display_name').trim().slice(0, 80), bio: n(str(f, 'bio'))?.slice(0, 500) ?? null, avatar_url: n(str(f, 'avatar_url')) };
  if (id !== user.id && ['super_admin', 'editor', 'author'].includes(str(f, 'role'))) upd.role = str(f, 'role');
  const { error } = await sb.from('profiles').update(upd).eq('id', id);
  refresh(); go('/admin/authors', error ? error.message : 'Profile updated.', !!error);
}
export async function createByline(f: FormData) {
  const { sb } = await requireStaff('super_admin');
  const p = z.object({ display_name: z.string().trim().min(2, 'Enter a name').max(80), bio: z.string().max(500).optional(), avatar_url: z.string().url().startsWith('https://').or(z.literal('')).optional() }).safeParse(Object.fromEntries(f));
  if (!p.success) go('/admin/authors', p.error.issues[0].message, true);
  const d = p.data!;
  const { error } = await sb.from('profiles').insert({ display_name: d.display_name, bio: n(d.bio), avatar_url: n(d.avatar_url), role: 'author', is_byline_only: true });
  refresh(); go('/admin/authors', error ? 'Could not add: ' + error.message : `${d.display_name} added. You can now select it as an article author.`, !!error);
}
export async function removeAuthor(f: FormData) {
  const { sb, user } = await requireStaff('super_admin');
  const id = str(f, 'id');
  if (id === user.id) go('/admin/authors', 'You cannot remove your own account.', true);
  const { count } = await sb.from('articles').select('id', { count: 'exact', head: true }).eq('author_id', id);
  if (count) go('/admin/authors', `This author has ${count} article(s). Change those articles to another author first.`, true);
  const { data: p } = await sb.from('profiles').select('is_byline_only').eq('id', id).maybeSingle();
  if (p?.is_byline_only) {
    const { error } = await sb.from('profiles').delete().eq('id', id);
    refresh(); go('/admin/authors', error ? error.message : 'Author removed.', !!error);
  }
  const admin = serviceClient();
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) go('/admin/authors', 'Could not remove: ' + error.message, true);
  await admin.from('profiles').delete().eq('id', id);
  refresh(); go('/admin/authors', 'Account removed.');
}

// ---------- settings ----------
export async function saveSettings(f: FormData) {
  const { sb } = await requireStaff('super_admin');
  const g = (k: string) => str(f, k).trim().slice(0, 500);
  const url = (k: string) => { const v = g(k); return v === '' || /^https:\/\//.test(v) ? v : ''; };
  const value = {
    name: g('name') || 'THE TREND ROOM', tagline: g('tagline'), subtagline: g('subtagline'), announcement: g('announcement'), logo_url: url('logo_url'),
    footer_text: g('footer_text'), newsletter_heading: g('newsletter_heading'), newsletter_blurb: g('newsletter_blurb'), seo_title: g('seo_title').slice(0, 70), seo_description: g('seo_description').slice(0, 200),
    contact: { email: g('email'), phone: g('phone'), address: g('address') },
    social: { instagram: url('instagram'), tiktok: url('tiktok'), facebook: url('facebook'), x: url('x'), youtube: url('youtube') },
  };
  const { error } = await sb.from('site_settings').upsert({ key: 'site', value });
  refresh(); go('/admin/settings', error ? error.message : 'Settings saved. Social links must start with https://', !!error);
}
