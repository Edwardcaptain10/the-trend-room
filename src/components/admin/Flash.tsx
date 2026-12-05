'use client';
import { useSearchParams } from 'next/navigation';
export default function Flash() {
  const p = useSearchParams(); const e = p.get('err'), m = p.get('msg');
  if (!e && !m) return null;
  return <p role="status" className={`mb-4 px-3 py-2 border ${e ? 'border-alert text-alert' : 'border-gold'}`}>{e ?? m}</p>;
}
