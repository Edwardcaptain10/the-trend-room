'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { uploadToMedia } from '@/lib/upload';
import { browserClient } from '@/lib/supabase/browser';
export function MediaUploader() {
  const r = useRouter(); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []); if (!files.length) return;
    setBusy(true); setMsg(''); let ok = 0;
    for (const f of files) { try { await uploadToMedia(f); ok++; } catch (x) { setMsg(`${f.name}: ${(x as Error).message}`); } }
    setBusy(false); e.target.value = ''; if (ok) { setMsg(`${ok} file(s) uploaded.`); r.refresh(); }
  }
  return <div><input type="file" multiple accept="image/*,video/mp4,video/webm" onChange={onPick} disabled={busy} aria-label="Upload files" />{busy && <span className="ml-2 text-sm">Uploading...</span>}{msg && <p role="status" className="text-sm mt-1">{msg}</p>}</div>;
}
export function ReplaceButton({ path, kind }: { path: string; kind: string }) {
  const r = useRouter(); const [msg, setMsg] = useState('');
  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith(kind)) { setMsg(`Pick a ${kind} file.`); return; }
    if (f.size > (kind === 'image' ? 8 : 50) * 1024 * 1024) { setMsg('File is too large.'); return; }
    const { error } = await browserClient().storage.from('media').upload(path, f, { contentType: f.type, upsert: true, cacheControl: '60' });
    setMsg(error ? error.message : 'Replaced. It may take a few minutes to show everywhere.'); if (!error) r.refresh();
  }
  return <label className="text-xs underline cursor-pointer">Replace<input type="file" className="sr-only" accept={kind + '/*'} onChange={onPick} />{msg && <span className="block no-underline text-[var(--muted)]">{msg}</span>}</label>;
}
