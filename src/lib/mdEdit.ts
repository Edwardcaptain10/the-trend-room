// Pure helpers used by the editor toolbar. Each returns the new text and the new selection.
export type Edit = { value: string; start: number; end: number };

export function wrap(value: string, start: number, end: number, mark: string, placeholder: string): Edit {
  const sel = value.slice(start, end);
  const before = value.slice(start - mark.length, start), after = value.slice(end, end + mark.length);
  if (sel && before === mark && after === mark) {
    return { value: value.slice(0, start - mark.length) + sel + value.slice(end + mark.length), start: start - mark.length, end: end - mark.length };
  }
  if (sel.startsWith(mark) && sel.endsWith(mark) && sel.length > mark.length * 2) {
    const inner = sel.slice(mark.length, sel.length - mark.length);
    return { value: value.slice(0, start) + inner + value.slice(end), start, end: start + inner.length };
  }
  const text = sel || placeholder;
  return { value: value.slice(0, start) + mark + text + mark + value.slice(end), start: start + mark.length, end: start + mark.length + text.length };
}

export type LineKind = 'h2' | 'h3' | 'ul' | 'ol' | 'quote';
const HAS: Record<LineKind, RegExp> = { h2: /^## /, h3: /^### /, ul: /^[-*+]\s/, ol: /^\d+[.)]\s/, quote: /^>\s?/ };
const ANY_PREFIX = /^(#{1,6}\s+|[-*+]\s+|\d+[.)]\s+|>\s?)/;

export function linePrefix(value: string, start: number, end: number, kind: LineKind): Edit {
  const ls = value.lastIndexOf('\n', start - 1) + 1;
  let le = value.indexOf('\n', end); if (le === -1) le = value.length;
  const lines = value.slice(ls, le).split('\n');
  const targets = lines.length === 1 ? [0] : lines.map((l, i) => (l.trim() ? i : -1)).filter((i) => i >= 0);
  const allHave = targets.length > 0 && targets.every((i) => HAS[kind].test(lines[i]));
  let n = 1;
  const next = lines.map((l, i) => {
    if (!targets.includes(i)) return l;
    const bare = l.replace(ANY_PREFIX, '');
    if (allHave) return bare;
    const p = kind === 'h2' ? '## ' : kind === 'h3' ? '### ' : kind === 'ul' ? '- ' : kind === 'quote' ? '> ' : `${n++}. `;
    return p + bare;
  });
  const text = next.join('\n');
  const single = lines.length === 1;
  const newEnd = single && !lines[0].trim() && !allHave ? ls + text.length : ls + text.length;
  return { value: value.slice(0, ls) + text + value.slice(le), start: single && start === end ? newEnd : ls, end: newEnd };
}

export function makeLink(value: string, start: number, end: number, url: string): Edit {
  const label = value.slice(start, end) || 'link text';
  const md = `[${label}](${url})`;
  return { value: value.slice(0, start) + md + value.slice(end), start: start + 1, end: start + 1 + label.length };
}

export function insertBlock(value: string, start: number, end: number, block: string): Edit {
  const before = value.slice(0, start), after = value.slice(end);
  const pre = !before ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const post = !after ? '\n' : after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
  const value2 = before + pre + block + post + after;
  const pos = (before + pre + block).length;
  return { value: value2, start: pos, end: pos };
}
