import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isConfigured, serviceClient } from '@/lib/supabase/server';

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(254) });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: 'Enter a valid email address.' }, { status: 400 });
  if (!isConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return NextResponse.json({ message: 'Newsletter is not connected yet. Add your Supabase keys to .env.local.' }, { status: 503 });
  const { error } = await serviceClient().from('subscribers').insert({ email: parsed.data.email });
  if (error && error.code !== '23505') return NextResponse.json({ message: 'Could not subscribe. Try again later.' }, { status: 500 });
  return NextResponse.json({ message: 'You are subscribed. Welcome to the room.' });
}
