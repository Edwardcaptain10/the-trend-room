'use client';

export default function ShareButtons({ url, title }: { url?: string; title?: string }) {
  const open = (network: 'fb' | 'x') => {
    const shareUrl = url ?? window.location.href;
    const shareTitle = title ?? document.title;
    const link =
      network === 'fb'
        ? `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
        : `https://x.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`;
    window.open(link, '_blank', 'noopener,noreferrer,width=600,height=500');
  };

  return (
    <div>
      <button type="button" onClick={() => open('fb')}>Share on Facebook</button>
      {' · '}
      <button type="button" onClick={() => open('x')}>Share on X</button>
    </div>
  );
}