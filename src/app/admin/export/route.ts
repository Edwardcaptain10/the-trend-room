import { getStaffOrNull } from '@/lib/admin';
export async function GET() {
  const s = await getStaffOrNull();
  if (!s || s.profile.role === 'author') return new Response('Forbidden', { status: 403 });
  const { data } = await s.sb.from('subscribers').select('email,created_at').order('created_at');
  const csv = 'email,subscribed_at\n' + (data ?? []).map((r) => `"${String(r.email).replace(/"/g, '""')}",${r.created_at}`).join('\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="subscribers.csv"' } });
}
