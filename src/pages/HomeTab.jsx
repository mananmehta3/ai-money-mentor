import { useState } from 'react';
import { useApp, TABS } from '../context/AppContext';
import { getScoreColor, getScoreLabel, calculateLocalScore, calculateDataConfidence } from '../utils/scoreCalculator';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Hey there';
}

const NUDGES = [
  { icon: '📈', text: 'Markets are up 2.1% today. Your SIP is on track!' },
  { icon: '🎯', text: 'You\'re 3 actions away from a score of 75.' },
  { icon: '💡', text: 'Review your term insurance — rates are historically low now.' },
];

export default function HomeTab() {
  const { state, dispatch } = useApp();
  const [actionFeedback, setActionFeedback] = useState(null); // null | 'up' | 'down' | 'skip'

  const scoreData = state.scoreData || calculateLocalScore(state.userData);
  const { overallScore, topAction, dimensions } = scoreData;
  const color = getScoreColor(overallScore);
  const label = getScoreLabel(overallScore);

  const { confidence, sources } = calculateDataConfidence(state.userData);

  const income = Number(state.userData.basicInfo.income) || 0;
  const totalExpenses =
    (Number(state.userData.expenses.rent) || 0) +
    (Number(state.userData.expenses.other) || 0) +
    (Number(state.userData.expenses.family) || 0);
  const savings = income - totalExpenses;
  const sip = Number(state.userData.investments.sip) || 0;

  const nudge = NUDGES[overallScore % NUDGES.length];
  const showLowConfidence = confidence < 60;

  return (
    <div className="px-4 py-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-500 text-xs">{getGreeting()} 👋</p>
          <h1 className="text-xl font-bold text-white">
            {state.userData.basicInfo.name || state.userData.basicInfo.city || 'My Dashboard'}
          </h1>
        </div>
        <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-lg">
          💚
        </div>
      </div>

      {/* Score card */}
      <div
        className="rounded-3xl p-5 cursor-pointer"
        style={{ background: `linear-gradient(135deg, #0f2027, #203a43, #0d3320)` }}
        onClick={() => dispatch({ type: 'SET_TAB', payload: TABS.HEALTH_SCORE })}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-slate-400 text-xs mb-1">Money Health Score</p>
            <div className="flex items-end gap-2">
              <span className={`text-5xl font-black ${color.text}`}>{overallScore}</span>
              <span className="text-slate-500 text-sm mb-1">/100</span>
            </div>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${color.bg}/20 ${color.text}`}>
              {label}
            </span>
          </div>

          {/* Mini radar */}
          <div className="flex flex-col items-end gap-1">
            {dimensions && Object.entries(dimensions).slice(0, 6).map(([k, d]) => (
              <div key={k} className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 w-20 text-right truncate">{d.label || k}</span>
                <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${d.score >= 7 ? 'bg-emerald-500' : d.score >= 5 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${d.score * 10}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-3 flex items-center justify-between">
          <span className="text-xs text-slate-400">Tap to see full breakdown</span>
          <span className="text-emerald-400 text-xs">→</span>
        </div>
      </div>

      {/* #1 Action */}
      <div className="bg-emerald-950/60 border border-emerald-900/60 rounded-2xl p-4">
        <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider mb-2">#1 Action Today</p>

        {showLowConfidence ? (
          <div className="bg-slate-800/60 rounded-xl p-3 mb-2">
            <p className="text-xs text-amber-400 font-semibold mb-1">⚠️ Limited data</p>
            <p className="text-sm text-slate-400 leading-relaxed">
              We don't have enough data to advise on this yet. Manually check:{' '}
              <span className="text-slate-300">income → expenses → emergency fund → SIP.</span>
            </p>
          </div>
        ) : (
          <p className="text-sm text-white leading-relaxed mb-2">{topAction}</p>
        )}

        {!showLowConfidence && (
          <p className="text-xs text-slate-600 mb-2">
            ~{confidence}% confidence · Based on your {sources.slice(0, 3).join(', ')} data
          </p>
        )}

        <div className="border-t border-emerald-900/40 pt-2.5">
          {actionFeedback === null ? (
            <div className="flex items-center justify-between">
              <button
                onClick={() => setActionFeedback('skip')}
                className="text-xs text-slate-400 hover:text-white underline underline-offset-2 transition-colors"
              >
                Doesn't apply to me
              </button>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-300 font-medium">Helpful?</span>
                <button onClick={() => setActionFeedback('up')} className="text-base hover:scale-125 transition-transform">👍</button>
                <button onClick={() => setActionFeedback('down')} className="text-base hover:scale-125 transition-transform">👎</button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-emerald-400 text-center">✓ Thanks for your feedback</p>
          )}
          <p className="text-xs text-slate-700 text-center mt-1.5">Educational only · Not SEBI-registered advice</p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Monthly Savings', value: `₹${savings > 0 ? Math.round(savings / 1000) + 'k' : '0'}`, sub: savings > 0 ? 'available' : 'check expenses', color: savings > 0 ? 'text-emerald-400' : 'text-red-400' },
          { label: 'SIP Amount', value: `₹${sip > 0 ? Math.round(sip / 1000) + 'k' : '0'}`, sub: 'per month', color: 'text-blue-400' },
          { label: 'Score Rank', value: overallScore >= 70 ? 'Top 25%' : overallScore >= 50 ? 'Top 50%' : 'Bottom 50%', sub: 'vs peers', color: 'text-amber-400' },
        ].map((s) => (
          <div key={s.label} className="bg-slate-800 rounded-2xl p-3 border border-slate-700">
            <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
            <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
            <p className="text-slate-600 text-xs">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Nudge */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 flex gap-3">
        <span className="text-xl">{nudge.icon}</span>
        <p className="text-sm text-slate-300 leading-relaxed">{nudge.text}</p>
      </div>

      {/* Life event CTA */}
      <button
        onClick={() => dispatch({ type: 'SET_TAB', payload: TABS.LIFE_EVENTS })}
        className="w-full bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-2xl p-4 flex items-center gap-3 transition-all"
      >
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-xl">
          ⚡
        </div>
        <div className="text-left">
          <div className="text-sm font-semibold text-white">Log a Life Event</div>
          <div className="text-xs text-slate-500">Salary hike, job change, marriage & more</div>
        </div>
        <span className="ml-auto text-slate-600">→</span>
      </button>

      {/* SEBI disclaimer */}
      <p className="text-xs text-slate-700 text-center pb-2">
        ⚠️ Educational only · Not SEBI-registered investment advice
      </p>
    </div>
  );
}
