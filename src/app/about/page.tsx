import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'About', description: 'THE TREND ROOM is a Nigerian digital media platform covering entertainment, campus life, trending stories, culture and exclusive interviews.' };
export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 mt-10 space-y-5 text-lg leading-8">
      <h1 className="font-display text-4xl md:text-5xl font-extrabold">About THE TREND ROOM</h1>
      <p>THE TREND ROOM is a Nigerian digital media platform committed to keeping readers informed, entertained and connected to the conversations shaping society.</p>
      <p>Our coverage includes entertainment, campus life, trending stories, culture and exclusive interviews.</p>
      <p>Our mission is to inform minds, start conversations and give important stories a platform.</p>
      <p><a className="underline hover:text-gold" href="/editorial-standards">Read our editorial standards</a></p>
    </div>
  );
}
