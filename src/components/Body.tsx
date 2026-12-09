import Image from 'next/image';
import { parseMarkdown, type Inline } from '@/lib/markdown';

function Inl({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((n, i) => {
        switch (n.t) {
          case 'text': return n.v;
          case 'br': return <br key={i} />;
          case 'strong': return <strong key={i} className="font-bold"><Inl nodes={n.c} /></strong>;
          case 'em': return <em key={i}><Inl nodes={n.c} /></em>;
          case 'code': return <code key={i} className="px-1 bg-[var(--line)] text-[0.9em]">{n.v}</code>;
          case 'link': return <a key={i} href={n.href} target="_blank" rel="noopener noreferrer" className="underline text-gold hover:no-underline"><Inl nodes={n.c} /></a>;
        }
      })}
    </>
  );
}

function isSupabase(src: string) { try { return new URL(src).hostname.endsWith('.supabase.co'); } catch { return false; } }

export default function Body({ text }: { text: string }) {
  const blocks = parseMarkdown(text);
  return (
    <div className="article-body space-y-5 text-lg leading-8">
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h':
            return b.level === 2
              ? <h2 key={i} className="font-display text-3xl font-extrabold leading-tight pt-6 pl-4 border-l-4 border-gold"><Inl nodes={b.c} /></h2>
              : b.level === 3
                ? <h3 key={i} className="font-display text-2xl font-bold leading-snug pt-4 pl-4 border-l-4 border-gold"><Inl nodes={b.c} /></h3>
                : <h4 key={i} className="font-display text-xl font-bold pt-2"><Inl nodes={b.c} /></h4>;
          case 'p': return <p key={i}><Inl nodes={b.c} /></p>;
          case 'ul': return <ul key={i} className="list-disc pl-6 space-y-2">{b.items.map((it, j) => <li key={j}><Inl nodes={it} /></li>)}</ul>;
          case 'ol': return <ol key={i} className="list-decimal pl-6 space-y-2">{b.items.map((it, j) => <li key={j}><Inl nodes={it} /></li>)}</ol>;
          case 'quote': return <blockquote key={i} className="border-l-4 border-gold pl-4 italic text-[var(--muted)]"><Inl nodes={b.c} /></blockquote>;
          case 'hr': return <hr key={i} className="border-[var(--line)]" />;
          case 'img':
            return (
              <figure key={i}>
                {isSupabase(b.src)
                  ? <Image src={b.src} alt={b.alt} width={1200} height={800} className="w-full h-auto" />
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img src={b.src} alt={b.alt} className="w-full h-auto" loading="lazy" />}
                {b.alt && <figcaption className="text-sm text-[var(--muted)] mt-1">{b.alt}</figcaption>}
              </figure>
            );
        }
      })}
    </div>
  );
}
