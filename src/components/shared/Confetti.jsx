import { useEffect, useState } from 'react';

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#f472b6', '#a78bfa', '#ffffff', '#34d399', '#fbbf24'];
const COUNT = 90;

function randomBetween(a, b) {
  return a + Math.random() * (b - a);
}

export default function Confetti({ active }) {
  const [pieces, setPieces] = useState([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) return;
    const generated = Array.from({ length: COUNT }, (_, i) => ({
      id: i,
      left: `${randomBetween(0, 100)}%`,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      fallDuration: `${randomBetween(2.5, 4.5)}s`,
      swayDuration: `${randomBetween(1.5, 3)}s`,
      delay: `${randomBetween(0, 1.8)}s`,
      width: `${randomBetween(6, 12)}px`,
      height: `${randomBetween(8, 16)}px`,
      borderRadius: Math.random() > 0.5 ? '50%' : '2px',
    }));
    setPieces(generated);
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [active]);

  if (!visible || pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 9999 }}>
      {pieces.map((p) => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            backgroundColor: p.color,
            width: p.width,
            height: p.height,
            borderRadius: p.borderRadius,
            animationDuration: `${p.fallDuration}, ${p.swayDuration}`,
            animationDelay: `${p.delay}, ${p.delay}`,
          }}
        />
      ))}
    </div>
  );
}
