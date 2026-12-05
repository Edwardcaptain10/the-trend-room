import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isConfigured, publicClient } from '@/lib/supabase/server';
const schema = z.object({ article_id: z.string().uuid(), name: z.string().trim().min(1).max(60), body: z.string().trim().min(3).max(1000), website: z.string().max(0).optional() });
export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ message: 'Enter your name and a comment of at least 3 characters.' }, { status: 400 });
  if (!isConfigured()) return NextResponse.json({ message: 'Comments are not connected yet.' }, { status: 503 });
  const { website, ...row } = p.data;
  const { error } = await publicClient().from('comments').insert({ ...row, approved: false });
  if (error) return NextResponse.json({ message: 'Could not post your comment. Try again later.' }, { status: 500 });
  return NextResponse.json({ message: 'Thanks. Your comment will appear after a moderator approves it.' });
}
