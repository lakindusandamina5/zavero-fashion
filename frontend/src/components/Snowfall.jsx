import React, { useMemo } from 'react';

const SEASONAL_THEMES = {
  0: { // January - New Year
    name: 'Happy New Year',
    items: ['✨', '✦', '•'],
    colors: ['#FACC15', '#FDE047', '#FFFFFF'],
    count: 35,
  },
  1: { // February - Valentine's
    name: "Valentine's Special",
    items: ['❤', '♥', '✦'],
    colors: ['#FB7185', '#F43F5E', '#FDA4AF'],
    count: 28,
  },
  3: { // April - Sinhala & Tamil New Year (Avurudu)
    name: 'Subha Aluth Avuruddak Wewa!',
    items: ['🌸', '✿', '❀'],
    colors: ['#F59E0B', '#F97316', '#FACC15'],
    count: 32,
  },
  4: { // May - Vesak
    name: 'Vesak Festival',
    items: ['🪷', '✦', '❀'],
    colors: ['#F472B6', '#FDE047', '#FFFFFF'],
    count: 30,
  },
  5: { // June - Poson
    name: 'Poson Festival',
    items: ['🪷', '✦'],
    colors: ['#FFFFFF', '#FDE047'],
    count: 25,
  },
  9: { // October - Halloween
    name: 'Spooky Season',
    items: ['🎃', '🦇', '✦'],
    colors: ['#F97316', '#A855F7', '#FACC15'],
    count: 26,
  },
  10: { // November - Deepavali / Black Friday
    name: 'Festive Deals',
    items: ['🪔', '✨', '✦'],
    colors: ['#F59E0B', '#FACC15', '#FDE047'],
    count: 32,
  },
  11: { // December - Christmas Snowfall
    name: 'Merry Christmas',
    items: ['❄', '❅', '•'],
    colors: ['#FFFFFF', '#E0F2FE', '#BAE6FD'],
    count: 45,
  },
};

const DEFAULT_THEME = {
  name: 'Zavero Luxury',
  items: ['•', '✦'],
  colors: ['#EAB308', '#FDE047'],
  count: 20,
};

export default function Snowfall({ overrideMonth = null }) {
  const currentMonth = overrideMonth !== null ? overrideMonth : new Date().getMonth();
  const theme = SEASONAL_THEMES[currentMonth] || DEFAULT_THEME;

  const particles = useMemo(() => {
    return Array.from({ length: theme.count }, (_, i) => {
      const char = theme.items[i % theme.items.length];
      const color = theme.colors[i % theme.colors.length];
      const left = Math.random() * 100;
      const duration = 8 + Math.random() * 10; // 8s - 18s
      const delay = Math.random() * -15;
      const size = char === '•' ? 6 + Math.random() * 5 : 12 + Math.random() * 10;
      const opacity = 0.35 + Math.random() * 0.45;

      return { id: i, char, color, left, duration, delay, size, opacity };
    });
  }, [currentMonth]);

  return (
    <>
      <style>{`
        @keyframes seasonalFall {
          0% {
            transform: translateY(-10vh) translateX(0px) rotate(0deg);
          }
          50% {
            transform: translateY(50vh) translateX(18px) rotate(180deg);
          }
          100% {
            transform: translateY(110vh) translateX(-12px) rotate(360deg);
          }
        }
      `}</style>

      <div
        className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
        aria-hidden="true"
      >
        {particles.map((p) => (
          <span
            key={p.id}
            style={{
              position: 'absolute',
              top: '-5%',
              left: `${p.left}%`,
              color: p.color,
              fontSize: `${p.size}px`,
              opacity: p.opacity,
              animation: `seasonalFall ${p.duration}s linear ${p.delay}s infinite`,
              textShadow: '0 0 6px rgba(255,255,255,0.25)',
              userSelect: 'none',
            }}
          >
            {p.char}
          </span>
        ))}
      </div>
    </>
  );
}