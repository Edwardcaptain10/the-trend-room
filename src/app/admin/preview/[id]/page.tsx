import Image from 'next/image';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/admin';
import Body from '@/components/Body';
export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb } = await requireStaff();
  const { data: a } = await sb.from('articles').select('*, categories(name), profiles(display_name)').eq('id', id).maybeSingle();
  if (!a) notFound();
  return (
    <article className="max-w-3xl mx-auto">
      <p className="border border-gold px-3 py-2 text-sm" role="note">Preview ({a.status}). Visitors cannot see this page.</p>
      <p className="mt-4 text-sm">{a.categories?.name}</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl font-extrabold leading-tight">{a.title}</h1>
      {a.excerpt && <p className="mt-4 text-xl text-[var(--muted)]">{a.excerpt}</p>}
      <p className="mt-3 text-sm text-[var(--muted)]">By {a.profiles?.display_name ?? 'TTR Desk'}</p>
      {a.correction_note && <p className="mt-4 border-l-4 border-alert px-3 py-2 text-sm"><strong>Correction:</strong> {a.correction_note}</p>}
      {a.featured_image_url && <Image src={a.featured_image_url} alt={a.image_alt ?? a.title} width={1600} height={1000} className="mt-6 w-full h-auto" />}
      <div className="mt-8"><Body text={a.body} /></div>
    </article>
  );
}
