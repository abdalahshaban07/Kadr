import { useState } from 'react';
import type { Film } from './data';
import { imageUrl } from './catalog';

function hash(n: number) { let x = n * 2654435761 >>> 0; return () => { x = (x ^ (x << 13)) >>> 0; x = (x ^ (x >>> 17)) >>> 0; x = (x ^ (x << 5)) >>> 0; return (x % 1000) / 1000; }; }

// Original generated poster art: gradient, genre motif and title typography, unique per film.
export function Poster({ film, lang, wide = false }: { film: Film; lang: 'ar' | 'en'; wide?: boolean }) {
  const [broken, setBroken] = useState(false);
  const path = wide ? film.backdrop || film.img : film.img;
  if (path && !broken) return <img className="posterart real" src={imageUrl(path, wide ? 'w780' : 'w500')} alt={film.title[lang]} loading="lazy" onError={() => setBroken(true)} />;
  const num = [...film.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const r = hash(num * 97 + 13);
  const w = wide ? 800 : 480, h = wide ? 450 : 640;
  const g = film.genres[0];
  const c = film.accent;
  const shapes: JSX.Element[] = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h * 0.7, s = 30 + r() * 140;
    if (g === 'scifi') shapes.push(<circle key={i} cx={x} cy={y} r={s / 2} fill="none" stroke={c} strokeOpacity={0.15 + r() * 0.35} strokeWidth={2 + r() * 3} />);
    else if (g === 'drama') shapes.push(<rect key={i} x={x - s / 2} y={y - s} width={s} height={s * 2} rx={s / 2} fill={c} fillOpacity={0.08 + r() * 0.18} />);
    else if (g === 'adventure') shapes.push(<path key={i} d={`M${x - s} ${y + s} L${x} ${y - s} L${x + s} ${y + s}Z`} fill={c} fillOpacity={0.1 + r() * 0.22} />);
    else if (g === 'thriller') shapes.push(<rect key={i} x={x} y={0} width={4 + r() * 18} height={h} fill={c} fillOpacity={0.06 + r() * 0.2} transform={`rotate(${12 + r() * 6} ${w / 2} ${h / 2})`} />);
    else if (g === 'comedy') shapes.push(<circle key={i} cx={x} cy={y} r={s / 2.5} fill={c} fillOpacity={0.15 + r() * 0.3} />);
    else shapes.push(<path key={i} d={`M${x} ${y} q${s / 2} ${-s} ${s} 0`} fill="none" stroke={c} strokeOpacity={0.5} strokeWidth={4} />);
  }
  const hue = Math.round(r() * 40);
  const title = film.title[lang];
  const words = title.split(' ');
  const lines = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : words;
  return (
    <svg className="posterart" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={title}>
      <defs>
        <linearGradient id={`g${film.id}${wide ? 'w' : ''}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c} stopOpacity=".9" />
          <stop offset=".55" stopColor="#10121c" />
          <stop offset="1" stopColor={`hsl(${220 + hue} 45% 8%)`} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#g${film.id}${wide ? 'w' : ''})`} />
      {shapes}
      <circle cx={w * (0.25 + r() * 0.5)} cy={h * (0.22 + r() * 0.2)} r={wide ? 60 : 46} fill="#fff" fillOpacity=".9" />
    </svg>
  );
}
