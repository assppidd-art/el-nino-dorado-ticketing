import { useMemo } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

function generateStars(count: number, seed: number): Star[] {
  const stars: Star[] = [];
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rand() * 100,
      y: rand() * 100,
      size: rand() * 3 + 1,
      delay: rand() * 5,
      duration: rand() * 4 + 2,
    });
  }
  return stars;
}

export default function StarField() {
  const stars = useMemo(() => generateStars(120, 42), []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {stars.map((star, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-gold-100"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
          }}
        />
      ))}
      {/* Floating larger stars */}
      {[
        { left: '8%', top: '15%', size: 18, delay: 0, dur: 8 },
        { left: '85%', top: '20%', size: 14, delay: 1.5, dur: 10 },
        { left: '70%', top: '70%', size: 16, delay: 0.8, dur: 9 },
        { left: '15%', top: '75%', size: 12, delay: 2, dur: 7 },
        { left: '50%', top: '40%', size: 10, delay: 1, dur: 11 },
      ].map((s, i) => (
        <div
          key={`big-${i}`}
          className="absolute text-gold-300/40"
          style={{
            left: s.left,
            top: s.top,
            animation: `float ${s.dur}s ease-in-out ${s.delay}s infinite`,
          }}
        >
          <svg width={s.size} height={s.size} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
      ))}
    </div>
  );
}
