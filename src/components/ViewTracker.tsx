'use client';
import { useEffect } from 'react';

export default function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `ttr_view_${slug}`;
    // wait 3 seconds so quick bounces and link prefetches are not counted
    const timer = setTimeout(() => {
      try {
        const last = Number(sessionStorage.getItem(key) ?? 0);
        if (Date.now() - last < 30 * 60 * 1000) return;
        sessionStorage.setItem(key, String(Date.now()));
      } catch {}
      fetch('/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
        keepalive: true,
      }).catch(() => {});
    }, 3000);
    return () => clearTimeout(timer);
  }, [slug]);
  return null;
}