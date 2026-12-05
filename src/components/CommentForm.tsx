'use client';
import { useState } from 'react';
export default function CommentForm({ articleId }: { articleId: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget;
    setState('loading');
    const res = await fetch('/api/comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), article_id: articleId }) });
    const json = await res.json().catch(() => ({}));
    setState(res.ok ? 'ok' : 'error'); setMsg(json.message ?? 'Something went wrong.'); if (res.ok) form.reset();
  }
  const f = 'w-full px-3 py-2 border border-[var(--line)] bg-[var(--card)]';
  return (
    <form onSubmit={submit} className="grid gap-3">
      <label className="text-sm">Name<input name="name" required maxLength={60} className={f} /></label>
      <label className="text-sm">Comment<textarea name="body" required minLength={3} maxLength={1000} rows={4} className={f} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button disabled={state === 'loading'} className="px-4 py-2 bg-gold text-ink font-bold justify-self-start disabled:opacity-60">{state === 'loading' ? 'Sending...' : 'Post comment'}</button>
      {(state === 'ok' || state === 'error') && <p role="status" className={state === 'error' ? 'text-alert' : ''}>{msg}</p>}
    </form>
  );
}
