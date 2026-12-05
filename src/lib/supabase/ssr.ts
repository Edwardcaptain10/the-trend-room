import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
// Server client that acts AS THE LOGGED-IN USER, so database row-level security applies.
export async function serverClient() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* called from a Server Component: middleware refreshes the session */ } },
    },
  });
}
