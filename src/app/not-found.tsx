import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-7xl font-extrabold text-gold">404</p>
      <h1 className="mt-4 font-display text-3xl font-extrabold">This page is not in the room.</h1>
      <p className="mt-2 text-[var(--muted)]">The link may be wrong or the story may have been removed.</p>
      <Link href="/" className="inline-block mt-6 px-6 py-3 bg-gold text-ink font-bold">Back to the homepage</Link>
    </div>
  );
}
