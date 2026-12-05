import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isConfigured, serviceClient } from '@/lib/supabase/server';
const schema = z.object({
  name: z.string().trim().min(1).max(100), email: z.string().trim().email().max(254),
  topic: z.enum(['Editorial enquiry', 'Story submission', 'Partnership enquiry', 'Other']),
  message: z.string().trim().min(10).max(5000),
});
export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ message: 'Check your details: name, a valid email and a message of at least 10 characters.' }, { status: 400 });
  if (!isConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return NextResponse.json({ message: 'Contact form is not connected yet. Add your Supabase keys.' }, { status: 503 });
  const { error } = await serviceClient().from('contact_messages').insert(p.data);
  if (error) return NextResponse.json({ message: 'Could not send your message. Try again later.' }, { status: 500 });
  return NextResponse.json({ message: 'Message sent. We will get back to you.' });
}
