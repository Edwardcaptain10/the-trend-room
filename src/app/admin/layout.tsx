import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { getStaffOrNull } from '@/lib/admin';
import Flash from '@/components/admin/Flash';
import { logout } from './actions';
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await getStaffOrNull();
  const r = s?.profile.role;
  const links: [string, string, boolean][] = [['Dashboard', '/admin', true], ['Articles', '/admin/articles', true], ['Media', '/admin/media', true],
    ['Categories', '/admin/categories', r !== 'author'], ['Homepage', '/admin/homepage', r !== 'author'], ['Comments', '/admin/comments', r !== 'author'],
    ['Inbox', '/admin/inbox', r !== 'author'], ['Authors', '/admin/authors', r === 'super_admin'], ['Settings', '/admin/settings', r === 'super_admin']];
  return (
    <div className="mx-auto max-w-6xl px-4 mt-6">
      {s && (
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--line)] pb-3 text-sm" aria-label="Admin">
          {links.filter((l) => l[2]).map(([l, h]) => <Link key={h} href={h} className="hover:text-gold font-medium">{l}</Link>)}
          <span className="ml-auto text-[var(--muted)]">{s.profile.display_name} ({s.profile.role.replace('_', ' ')})</span>
          <form action={logout}><button className="underline">Sign out</button></form>
        </nav>
      )}
      <div className="mt-6"><Suspense><Flash /></Suspense>{children}</div>
    </div>
  );
}
