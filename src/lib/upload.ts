'use client';
import { browserClient } from './supabase/browser';
const IMG = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], VID = ['video/mp4', 'video/webm'];
export async function uploadToMedia(file: File): Promise<{ url: string; path: string }> {
  const isImg = IMG.includes(file.type), isVid = VID.includes(file.type);
  if (!isImg && !isVid) throw new Error('Unsupported file type. Use JPG, PNG, WebP, GIF, MP4 or WebM.');
  if (isImg && file.size > 8 * 1024 * 1024) throw new Error('Images must be under 8 MB.');
  if (isVid && file.size > 50 * 1024 * 1024) throw new Error('Videos must be under 50 MB.');
  const sb = browserClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error('Your session expired. Sign in again.');
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').slice(-60);
  const path = `uploads/${Date.now()}-${safe}`;
  const up = await sb.storage.from('media').upload(path, file, { contentType: file.type, cacheControl: '31536000' });
  if (up.error) throw new Error(up.error.message);
  const url = sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  const ins = await sb.from('media').insert({ path, url, kind: isImg ? 'image' : 'video', alt: '', uploaded_by: user.id });
  if (ins.error) throw new Error(ins.error.message);
  return { url, path };
}
