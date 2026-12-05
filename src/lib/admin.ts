import { redirect } from 'next/navigation';
import { serverClient } from './supabase/ssr';
export type Role = 'super_admin' | 'editor' | 'author';
export async function getStaffOrNull() {
  const sb = await serverClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: profile } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (!profile) return null;
  return { sb, user, profile: profile as { id: string; display_name: string; role: Role; bio: string | null } };
}
export async function requireStaff(...roles: Role[]) {
  const s = await getStaffOrNull();
  if (!s) redirect('/admin/login?err=' + encodeURIComponent('Sign in with a staff account.'));
  if (roles.length && !roles.includes(s.profile.role)) redirect('/admin?err=' + encodeURIComponent('You do not have permission for that.'));
  return s;
}
export const go = (path: string, msg: string, isErr = false): never => redirect(`${path}?${isErr ? 'err' : 'msg'}=${encodeURIComponent(msg)}`);
