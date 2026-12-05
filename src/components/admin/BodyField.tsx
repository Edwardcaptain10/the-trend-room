'use client';
import { useRef, useState } from 'react';
import { uploadToMedia } from '@/lib/upload';
import { wrap, linePrefix, makeLink, insertBlock, type Edit, type LineKind } from '@/lib/mdEdit';
import Body from '../Body';

export default function BodyField({ defaultValue = '' }: { defaultValue?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(defaultValue.replace(/\r\n?/g, '\n'));
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  function apply(fn: (v: string, s: number, e: number) => Edit) {
    const t = ref.current; if (!t) return;
    const r = fn(t.value, t.selectionStart, t.selectionEnd);
    setValue(r.value);
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(r.start, r.end); });
  }
  const bold = () => apply((v, s, e) => wrap(v, s, e, '**', 'bold text'));
  const italic = () => apply((v, s, e) => wrap(v, s, e, '*', 'italic text'));
  const line = (k: LineKind) => () => apply((v, s, e) => linePrefix(v, s, e, k));
  function link() {
    const url = window.prompt('Link address (starting with https://)');
    if (!url) return;
    if (!/^(https?:\/\/|mailto:)\S+$/i.test(url)) { setErr('Links must start with https:// or http://'); return; }
    setErr(''); apply((v, s, e) => makeLink(v, s, e, url));
  }
  async function pickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true); setErr('');
    try { const { url } = await uploadToMedia(file); apply((v, s, en) => insertBlock(v, s, en, `![Describe this image](${url})`)); }
    catch (x) { setErr((x as Error).message); }
    setBusy(false); e.target.value = '';
  }
  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(e.ctrlKey || e.metaKey)) return;
    if (e.key === 'b') { e.preventDefault(); bold(); } else if (e.key === 'i') { e.preventDefault(); italic(); }
  }

  const tb = 'px-3 py-1.5 border border-[var(--line)] bg-[var(--card)] text-sm hover:border-gold';
  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <label htmlFor="body" className="text-sm">Article text</label>
        <div className="flex gap-1" role="tablist" aria-label="Editor view">
          <button type="button" role="tab" aria-selected={tab === 'write'} onClick={() => setTab('write')} className={`${tb} ${tab === 'write' ? 'bg-gold text-ink font-bold' : ''}`}>Write</button>
          <button type="button" role="tab" aria-selected={tab === 'preview'} onClick={() => setTab('preview')} className={`${tb} ${tab === 'preview' ? 'bg-gold text-ink font-bold' : ''}`}>Preview</button>
        </div>
      </div>
      {tab === 'write' && (
        <div className="mt-2 flex flex-wrap gap-1" role="toolbar" aria-label="Formatting">
          <button type="button" className={tb} onClick={line('h2')} title="Big heading">Heading</button>
          <button type="button" className={tb} onClick={line('h3')} title="Smaller heading">Subheading</button>
          <button type="button" className={`${tb} font-bold`} onClick={bold} title="Bold (Ctrl+B)">B</button>
          <button type="button" className={`${tb} italic`} onClick={italic} title="Italic (Ctrl+I)">I</button>
          <button type="button" className={tb} onClick={line('ul')} title="Bullet list">• List</button>
          <button type="button" className={tb} onClick={line('ol')} title="Numbered list">1. List</button>
          <button type="button" className={tb} onClick={line('quote')} title="Quote">Quote</button>
          <button type="button" className={tb} onClick={link} title="Add a link">Link</button>
          <label className={`${tb} cursor-pointer`}>{busy ? 'Uploading...' : 'Image'}<input type="file" accept="image/*" onChange={pickImage} disabled={busy} className="sr-only" /></label>
        </div>
      )}
      <textarea id="body" ref={ref} name="body" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} rows={22}
        className={`mt-2 w-full px-3 py-2 border border-[var(--line)] bg-[var(--card)] text-base leading-7 ${tab === 'preview' ? 'hidden' : ''}`} />
      {tab === 'write' && <p className="text-xs text-[var(--muted)] mt-1">Select text, then click a button. Leave a blank line between paragraphs. Use the Preview tab to see exactly what readers will see.</p>}
      {tab === 'preview' && (
        <div className="mt-2 border border-[var(--line)] p-4 bg-[var(--card)]" aria-live="polite">
          {value.trim() ? <Body text={value} /> : <p className="text-[var(--muted)]">Nothing to preview yet.</p>}
        </div>
      )}
      {err && <p className="text-alert text-sm mt-1" role="alert">{err}</p>}
    </div>
  );
}
