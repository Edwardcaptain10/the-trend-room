'use client';
import { useState } from 'react';
export default function NewsletterForm() {
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    setState('loading');
    const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    const json = await res.json().catch(() => ({}));
    setState(res.ok ? 'ok' : 'error'); setMsg(json.message ?? (res.ok ? 'You are subscribed.' : 'Something went wrong. Try again.'));
  }
  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2" noValidate>
      <label htmlFor="nl-email" className="sr-only">Email address</label>
      <input id="nl-email" name="email" type="email" required placeholder="you@example.com" className="flex-1 px-4 py-3 text-ink bg-white border border-[var(--line)]" />
      <button disabled={state === 'loading'} className="px-6 py-3 bg-gold text-ink font-bold disabled:opacity-60">{state === 'loading' ? 'Subscribing...' : 'Subscribe'}</button>
      {state !== 'idle' && state !== 'loading' && <p role="status" className={`text-sm sm:basis-full ${state === 'ok' ? 'text-gold' : 'text-red-400'}`}>{msg}</p>}
    </form>
  );
}
