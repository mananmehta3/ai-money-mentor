import { useState, useEffect } from 'react';

const TIPS = [
  'Emergency funds are the foundation of financial health.',
  'Indians who invest 20% of income retire 10 years earlier.',
  'Term insurance protects your family when it matters most.',
  'SIPs work best when started early and never paused.',
  'Tax efficiency can add ₹46,800 back to your pocket annually.',
  'The best time to start was yesterday. Second best is today.',
];

export default function LoadingState({ message, subMessage }) {
  const [tipIndex, setTipIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setTipIndex((i) => (i + 1) % TIPS.length);
        setVisible(true);
      }, 400);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-8 bg-slate-900">
      {/* Animated spinner */}
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-full border-4 border-slate-700" />
        <div className="absolute inset-0 w-24 h-24 rounded-full border-4 border-transparent border-t-emerald-500 animate-spin-slow" />
        <div className="absolute inset-0 flex items-center justify-center text-3xl">
          💚
        </div>
      </div>

      <h2 className="text-xl font-bold text-white text-center mb-2">{message}</h2>
      {subMessage && (
        <p className="text-slate-400 text-sm text-center mb-8">{subMessage}</p>
      )}

      {/* Rotating tip */}
      <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700 max-w-xs">
        <p className="text-xs text-emerald-400 font-semibold mb-1 uppercase tracking-wider">
          💡 Did you know?
        </p>
        <p
          className="text-slate-300 text-sm leading-relaxed transition-opacity duration-400"
          style={{ opacity: visible ? 1 : 0 }}
        >
          {TIPS[tipIndex]}
        </p>
      </div>
    </div>
  );
}
