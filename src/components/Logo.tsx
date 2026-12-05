export default function Logo({ compact = false, logoUrl }: { compact?: boolean; logoUrl?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (logoUrl) return <img src={logoUrl} alt="THE TREND ROOM" className="h-9 w-auto" />;
  return (
    <span className="inline-flex items-baseline gap-2 font-display font-extrabold leading-none" aria-label="The Trend Room">
      <span className="text-3xl tracking-tight">TTR</span>
      {!compact && <span className="hidden sm:inline text-sm font-semibold tracking-[0.18em] text-gold">THE TREND ROOM</span>}
    </span>
  );
}
