import { requireStaff } from '@/lib/admin';
import { getSiteSettings } from '@/lib/data';
import { saveSettings } from '../actions';
import ImageField from '@/components/admin/ImageField';
import { input, btn } from '@/lib/ui';
export default async function Settings() {
  await requireStaff('super_admin');
  const s: any = await getSiteSettings();
  const T = ({ n, l, v, area }: { n: string; l: string; v?: string; area?: boolean }) => <label className="text-sm block">{l}{area ? <textarea name={n} defaultValue={v ?? ''} rows={2} className={input} /> : <input name={n} defaultValue={v ?? ''} className={input} />}</label>;
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Website settings</h1>
      <form action={saveSettings} className="mt-6 grid gap-4 max-w-2xl">
        <T n="name" l="Website name" v={s.name} /><T n="tagline" l="Tagline" v={s.tagline} /><T n="subtagline" l="Secondary tagline" v={s.subtagline} />
        <ImageField name="logo_url" label="Logo (leave empty to use the built-in TTR wordmark)" defaultValue={s.logo_url} />
        <T n="announcement" l="Homepage announcement bar (empty hides it)" v={s.announcement} />
        <fieldset className="border border-[var(--line)] p-3 grid gap-3"><legend className="px-1 text-sm">Contact details (shown on the Contact page and footer)</legend>
          <T n="email" l="Email" v={s.contact?.email} /><T n="phone" l="Phone" v={s.contact?.phone} /><T n="address" l="Address" v={s.contact?.address} /></fieldset>
        <fieldset className="border border-[var(--line)] p-3 grid gap-3"><legend className="px-1 text-sm">Social media (full links starting with https://)</legend>
          {(['instagram', 'tiktok', 'facebook', 'x', 'youtube'] as const).map((k) => <T key={k} n={k} l={k === 'x' ? 'X' : k[0].toUpperCase() + k.slice(1)} v={s.social?.[k]} />)}</fieldset>
        <T n="footer_text" l="Footer note" v={s.footer_text} /><T n="newsletter_heading" l="Newsletter heading" v={s.newsletter_heading} /><T n="newsletter_blurb" l="Newsletter text" v={s.newsletter_blurb} area />
        <T n="seo_title" l="Default SEO title (max 70)" v={s.seo_title} /><T n="seo_description" l="Default SEO description (max 200)" v={s.seo_description} area />
        <button className={`${btn} justify-self-start`}>Save settings</button>
      </form>
    </>
  );
}
