import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSiteSettings, getCategories } from '@/lib/data';

const display = Playfair_Display({ subsets: ['latin'], variable: '--font-display', weight: ['600', '800'] });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans' });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  const title = s.seo_title || `THE TREND ROOM | ${s.tagline}`;
  const description = s.seo_description || 'Nigerian entertainment, campus news, trending stories, culture and exclusive interviews.';
  return { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'), title: { default: title, template: '%s | THE TREND ROOM' }, description, openGraph: { siteName: 'THE TREND ROOM', type: 'website', locale: 'en_NG' } };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSiteSettings();
  const nav = (await getCategories()).filter((c) => c.show_in_nav && !c.parent_id).map((c): [string, string] => [c.name, `/${c.slug}`]);
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable} font-sans antialiased`}>
        {s.announcement && <div className="bg-ink text-gold text-center text-sm py-2 px-4">{s.announcement}</div>}
        <Header nav={nav} logoUrl={s.logo_url || undefined} />
        <main>{children}</main>
        <Footer social={s.social} tagline={s.subtagline} text={s.footer_text} email={s.contact?.email} />
      </body>
    </html>
  );
}
