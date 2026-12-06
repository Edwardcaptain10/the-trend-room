export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const x = `https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
  return (
    <div>
      <a href={fb} target="_blank" rel="noopener noreferrer">Share on Facebook</a>
      {' · '}
      <a href={x} target="_blank" rel="noopener noreferrer">Share on X</a>
    </div>
  );
}