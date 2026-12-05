'use client';
import { useState } from 'react';
import { uploadToMedia } from '@/lib/upload';
export default function ImageField({ name, label, defaultValue = '' }: { name: string; label: string; defaultValue?: string }) {
  const [url, setUrl] = useState(defaultValue); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true); setErr('');
    try { setUrl((await uploadToMedia(file)).url); } catch (x) { setErr((x as Error).message); }
    setBusy(false); e.target.value = '';
  }
  return (
    <div>
      <label className="block text-sm mb-1" htmlFor={name}>{label}</label>
      <input id={name} name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://... or upload below" className="w-full px-3 py-2 border border-[var(--line)] bg-[var(--card)]" />
      <input type="file" accept="image/*" onChange={pick} disabled={busy} className="mt-2 text-sm" aria-label={`Upload ${label}`} />
      {busy && <span className="text-sm ml-2">Uploading...</span>}
      {err && <p className="text-alert text-sm mt-1" role="alert">{err}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="Preview" className="mt-2 max-h-40" />}
    </div>
  );
}
