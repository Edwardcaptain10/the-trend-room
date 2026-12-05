export const input = 'w-full px-3 py-2 border border-[var(--line)] bg-[var(--card)]';
export const btn = 'px-4 py-2 bg-gold text-ink font-bold disabled:opacity-60';
export const btn2 = 'px-4 py-2 border border-[var(--line)] hover:border-gold';
export const btnDanger = 'px-4 py-2 border border-alert text-alert hover:bg-alert hover:text-white';
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';
