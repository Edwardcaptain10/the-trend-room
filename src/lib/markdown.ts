// Safe Markdown parser. Produces a data tree (no HTML strings), so nothing a writer types can inject code.
export type Inline =
  | { t: 'text'; v: string } | { t: 'strong'; c: Inline[] } | { t: 'em'; c: Inline[] }
  | { t: 'code'; v: string } | { t: 'link'; href: string; c: Inline[] } | { t: 'br' };
export type Block =
  | { t: 'h'; level: 2 | 3 | 4; c: Inline[] } | { t: 'p'; c: Inline[] }
  | { t: 'ul' | 'ol'; items: Inline[][] } | { t: 'quote'; c: Inline[] }
  | { t: 'hr' } | { t: 'img'; alt: string; src: string };

const isAlnum = (ch: string | undefined) => !!ch && /[A-Za-z0-9]/.test(ch);
const SAFE_HREF = /^(https?:\/\/|mailto:)[^\s)]+$/i;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let buf = '';
  let i = 0;
  const flush = () => { if (buf) { out.push({ t: 'text', v: buf }); buf = ''; } };
  while (i < text.length) {
    const c = text[i];
    if (c === '\\' && i + 1 < text.length && '\\`*_[]()#!+-.>'.includes(text[i + 1])) { buf += text[i + 1]; i += 2; continue; }
    if (c === '\n') { flush(); out.push({ t: 'br' }); i++; continue; }
    if (c === '`') {
      const j = text.indexOf('`', i + 1);
      if (j > i + 1) { flush(); out.push({ t: 'code', v: text.slice(i + 1, j) }); i = j + 1; continue; }
    }
    if (c === '[') {
      const m = /^\[([^\]\n]+)\]\(([^\s)]+)\)/.exec(text.slice(i));
      if (m && SAFE_HREF.test(m[2])) { flush(); out.push({ t: 'link', href: m[2], c: parseInline(m[1]) }); i += m[0].length; continue; }
    }
    if (text.startsWith('***', i)) {
      const j = text.indexOf('***', i + 3);
      if (j > i + 3) { flush(); out.push({ t: 'strong', c: [{ t: 'em', c: parseInline(text.slice(i + 3, j)) }] }); i = j + 3; continue; }
    }
    if ((c === '*' || c === '_') && text[i + 1] === c) {
      const d = c + c;
      const prevOk = c === '*' || !isAlnum(text[i - 1]);
      const j = text.indexOf(d, i + 2);
      if (prevOk && j > i + 2 && text[i + 2] !== ' ' && text[j - 1] !== ' ') {
        flush(); out.push({ t: 'strong', c: parseInline(text.slice(i + 2, j)) }); i = j + 2; continue;
      }
    }
    if (c === '*' || c === '_') {
      const prevOk = c === '*' || !isAlnum(text[i - 1]);
      if (prevOk && text[i + 1] && text[i + 1] !== ' ' && text[i + 1] !== c) {
        let j = -1;
        for (let k = i + 1; k < text.length; k++) {
          if (text[k] === c && text[k + 1] === c) { k++; continue; }
          if (text[k] === c && text[k - 1] !== ' ' && (c === '*' || !isAlnum(text[k + 1]))) { j = k; break; }
        }
        if (j > i + 1) { flush(); out.push({ t: 'em', c: parseInline(text.slice(i + 1, j)) }); i = j + 1; continue; }
      }
    }
    buf += c; i++;
  }
  flush();
  return out;
}

export function parseMarkdown(src: string): Block[] {
  const lines = (src ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { t: 'ul' | 'ol'; items: string[] } | null = null;
  let quote: string[] = [];
  const flushPara = () => { if (para.length) { blocks.push({ t: 'p', c: parseInline(para.join('\n')) }); para = []; } };
  const flushList = () => { if (list) { blocks.push({ t: list.t, items: list.items.map(parseInline) }); list = null; } };
  const flushQuote = () => { if (quote.length) { blocks.push({ t: 'quote', c: parseInline(quote.join('\n')) }); quote = []; } };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim()) { flushAll(); continue; }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^\s{0,3}(#{1,6})\s+(.+)$/))) {
      flushAll(); const n = m[1].length;
      blocks.push({ t: 'h', level: n <= 2 ? 2 : n === 3 ? 3 : 4, c: parseInline(m[2].trim()) }); continue;
    }
    if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) { flushAll(); blocks.push({ t: 'hr' }); continue; }
    if ((m = line.trim().match(/^!\[(.*?)\]\((https:\/\/[^\s)]+)\)$/))) { flushAll(); blocks.push({ t: 'img', alt: m[1], src: m[2] }); continue; }
    if ((m = line.match(/^\s{0,3}>\s?(.*)$/))) { flushPara(); flushList(); quote.push(m[1]); continue; }
    if ((m = line.match(/^\s{0,3}[-*+]\s+(.*)$/))) {
      flushPara(); flushQuote();
      if (list && list.t === 'ul') list.items.push(m[1]); else { flushList(); list = { t: 'ul', items: [m[1]] }; }
      continue;
    }
    if ((m = line.match(/^\s{0,3}\d{1,3}[.)]\s+(.*)$/))) {
      flushPara(); flushQuote();
      if (list && list.t === 'ol') list.items.push(m[1]); else { flushList(); list = { t: 'ol', items: [m[1]] }; }
      continue;
    }
    if (list && /^\s+/.test(line)) { list.items[list.items.length - 1] += '\n' + line.trim(); continue; }
    flushList(); flushQuote();
    para.push(line.trim());
  }
  flushAll();
  return blocks;
}
