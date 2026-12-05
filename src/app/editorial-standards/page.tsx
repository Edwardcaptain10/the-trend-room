import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Editorial standards' };
const RULES = ['We verify information before we publish it.', 'We never fabricate news, quotations or interviews.', 'We separate confirmed facts from rumours, and say so when a story rests on unconfirmed reports.', 'We attribute information to reliable sources and credit original reporting and photography.', 'We get permission before publishing identifiable interview photographs.', 'We correct significant mistakes openly, with a visible note on the article.', 'We respect privacy.', 'We label sponsored content clearly.', 'We do not use misleading headlines.'];
export default function Standards() {
  return (
    <div className="mx-auto max-w-3xl px-4 mt-10">
      <h1 className="font-display text-4xl font-extrabold">Editorial standards</h1>
      <ul className="mt-6 list-disc pl-6 space-y-3 text-lg">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}
