import { useState, useEffect } from 'react';
import { useApp, SCREENS } from '../../context/AppContext';
import { getScoreColor, getScoreLabel, calculateLocalScore } from '../../utils/scoreCalculator';
import Confetti from '../shared/Confetti';

export default function ScoreReveal() {
  const { state, dispatch } = useApp();
  const scoreData = state.scoreData || calculateLocalScore(state.userData);
  const { overallScore, topAction, reasoning, dimensions } = scoreData;

  const [displayScore, setDisplayScore] = useState(0);
  const [phase, setPhase] = useState('counting'); // counting | revealed

  const color = getScoreColor(overallScore);
  const label = getScoreLabel(overallScore);

  // Animate count-up
  useEffect(() => {
    if (!state.scoreData) {
      dispatch({ type: 'SET_SCORE_DATA', payload: scoreData });
    }
    const duration = 1800;
    const steps = 60;
    const increment = overallScore / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= overallScore) {
        setDisplayScore(overallScore);
        setPhase('revealed');
        clearInterval(timer);
      } else {
        setDisplayScore(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, []);

  // Find weakest dimension
  const weakest = dimensions
    ? Object.entries(dimensions).sort((a, b) => a[1].score - b[1].score)[0]
    : null;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center px-4 py-8">
      <Confetti active={phase === 'revealed' && overallScore >= 70} />
      {/* Header */}
      <div className="text-center mb-8 animate-slide-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
        <p className="text-slate-400 text-sm mb-1">Your</p>
        <h1 className="text-xl font-bold text-white">Money Health Score</h1>
      </div>

      {/* Score circle */}
      <div className="relative mb-6">
        <svg width="200" height="200" className="-rotate-90">
          <circle cx="100" cy="100" r="88" fill="none" stroke="#1e293b" strokeWidth="12" />
          <circle
            cx="100" cy="100" r="88"
            fill="none"
            stroke={color.hex}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 88}`}
            strokeDashoffset={`${2 * Math.PI * 88 * (1 - displayScore / 100)}`}
            style={{ transition: 'stroke-dashoffset 0.05s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-6xl font-black ${color.text} animate-count`} style={{ opacity: 0, animationFillMode: 'forwards', animationDelay: '0.2s' }}>
            {displayScore}
          </span>
          <span className="text-slate-500 text-sm">out of 100</span>
          {phase === 'revealed' && (
            <span className={`text-sm font-bold mt-1 ${color.text}`}>{label}</span>
          )}
        </div>
      </div>

      {phase === 'revealed' && (
        <div className="w-full space-y-3 animate-fade-in" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          {/* Reasoning */}
          {reasoning && (
            <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700">
              <p className="text-slate-300 text-sm leading-relaxed">{reasoning}</p>
            </div>
          )}

          {/* Weakest area */}
          {weakest && (
            <div className="bg-red-950/50 rounded-2xl p-4 border border-red-900/50">
              <p className="text-xs text-red-400 font-semibold uppercase tracking-wider mb-1">
                🎯 Biggest opportunity: {weakest[1].label || weakest[0]}
              </p>
              <p className="text-sm text-white leading-relaxed">{topAction}</p>
            </div>
          )}

          {/* Dimension mini bars */}
          {dimensions && (
            <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">6 Dimensions</p>
              <div className="space-y-2">
                {Object.entries(dimensions).map(([key, dim], idx) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className="text-sm w-4">{dim.icon || '📊'}</span>
                    <span className="text-xs text-slate-400 w-28 truncate">{dim.label || key}</span>
                    <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${dim.score >= 7 ? 'bg-emerald-500' : dim.score >= 5 ? 'bg-amber-500' : 'bg-red-500'} transition-all duration-700`}
                        style={{ width: `${dim.score * 10}%`, transitionDelay: `${0.1 * idx}s` }}
                      />
                    </div>
                    <span className={`text-xs font-bold w-6 text-right ${dim.score >= 7 ? 'text-emerald-400' : dim.score >= 5 ? 'text-amber-400' : 'text-red-400'}`}>
                      {dim.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              dispatch({ type: 'SET_SCREEN', payload: SCREENS.MAIN });
            }}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-emerald-500/30"
          >
            See Full Breakdown →
          </button>

          <p className="text-xs text-slate-600 text-center">
            ⚠️ For educational purposes only. Not SEBI-registered investment advice.
          </p>
        </div>
      )}
    </div>
  );
}
