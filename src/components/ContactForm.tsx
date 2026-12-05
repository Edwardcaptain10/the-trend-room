'use client';
import { useState } from 'react';
export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setState('loading');
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    setState(res.ok ? 'ok' : 'error'); setMsg(json.message ?? 'Something went wrong. Try again.');
    if (res.ok) form.reset();
  }
  const f = 'w-full px-4 py-3 border border-[var(--line)] bg-[var(--card)]';
  return (
    <form onSubmit={submit} className="grid gap-4">
      <div><label htmlFor="name" className="block text-sm mb-1">Name</label><input id="name" name="name" required maxLength={100} className={f} /></div>
      <div><label htmlFor="email" className="block text-sm mb-1">Email</label><input id="email" name="email" type="email" required className={f} /></div>
      <div><label htmlFor="topic" className="block text-sm mb-1">Topic</label>
        <select id="topic" name="topic" className={f}><option>Editorial enquiry</option><option>Story submission</option><option>Partnership enquiry</option><option>Other</option></select></div>
      <div><label htmlFor="message" className="block text-sm mb-1">Message</label><textarea id="message" name="message" required minLength={10} maxLength={5000} rows={6} className={f} /></div>
      <button disabled={state === 'loading'} className="px-6 py-3 bg-gold text-ink font-bold disabled:opacity-60 justify-self-start">{state === 'loading' ? 'Sending...' : 'Send message'}</button>
      {(state === 'ok' || state === 'error') && <p role="status" className={state === 'ok' ? '' : 'text-alert'}>{msg}</p>}
    </form>
  );
}
