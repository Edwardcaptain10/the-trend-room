import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import { getSiteSettings } from '@/lib/data';
export const metadata: Metadata = { title: 'Contact', description: 'Editorial enquiries, story submissions and partnerships.' };
export default async function Contact() {
  const c = (await getSiteSettings()).contact;
  return (
    <div className="mx-auto max-w-2xl px-4 mt-10">
      <h1 className="font-display text-4xl font-extrabold">Contact us</h1>
      <p className="mt-2 text-[var(--muted)]">Send an editorial enquiry, submit a story or ask about partnerships.</p>
      {(c.email || c.phone || c.address) && <ul className="mt-4 text-sm space-y-1">{c.email && <li>Email: {c.email}</li>}{c.phone && <li>Phone: {c.phone}</li>}{c.address && <li>Address: {c.address}</li>}</ul>}
      <div className="mt-6"><ContactForm /></div>
    </div>
  );
}
