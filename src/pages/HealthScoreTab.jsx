import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getScoreColor, getScoreLabel, calculateLocalScore, calculateDataConfidence } from '../utils/scoreCalculator';
import ScoreBreakdown from '../components/score/ScoreBreakdown';
import WhatIfSimulator from '../components/score/WhatIfSimulator';
import SIPCalculator from '../components/score/SIPCalculator';

const HISTORY = [
  { month: 'Jan', score: 54 },
  { month: 'Feb', score: 57 },
  { month: 'Mar', score: 60 },
  { month: 'Apr', score: 58 },
  { month: 'May', score: 65 },
  { month: 'Now', score: null },
];

// Points boost per completed action: based on gap from perfect score
function calcCompletionBonus(dimensions, completedActions) {
  return completedActions.reduce((sum, key) => {
    const score = dimensions?.[key]?.score ?? 5;
    return sum + Math.max(1, Math.round((10 - score) * 0.4));
  }, 0);
}

export default function HealthScoreTab() {
  const { state, dispatch } = useApp();
  const [view, setView] = useState('main'); // 'main' | 'sip'

  const scoreData = state.scoreData || calculateLocalScore(state.userData);
  const { overallScore, dimensions } = scoreData;
  const { completedActions } = state;

  const bonus = calcCompletionBonus(dimensions, completedActions);
  const displayScore = Math.min(100, overallScore + bonus);

  const color = getScoreColor(displayScore);
  const label = getScoreLabel(displayScore);

  const history = HISTORY.map((h) => (h.month === 'Now' ? { ...h, score: displayScore } : h));
  const { confidence, sources } = calculateDataConfidence(state.userData);

  if (view === 'sip') {
    return <SIPCalculator onBack={() => setView('main')} />;
  }

  return (
    <div className="px-4 py-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Health Score</h1>
        <button
          onClick={() => setView('sip')}
          className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 hover:border-emerald-500/50 text-emerald-400 text-xs font-semibold px-3 py-2 rounded-xl transition-all"
        >
          📊 SIP Calc
        </button>
      </div>

      {/* Big score */}
      <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 text-center">
        <p className="text-slate-400 text-sm mb-2">Overall Money Health Score</p>
        <div className={`text-7xl font-black ${color.text} mb-1 transition-all duration-500`}>{displayScore}</div>
        <p className="text-slate-500 text-sm">out of 100</p>
        <div className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-bold ${color.text} bg-slate-700`}>
          {label}
        </div>

        {/* Completion bonus indicator */}
        {bonus > 0 && (
          <div className="mt-3 inline-flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-3 py-1">
            <span className="text-emerald-400 text-xs font-semibold">✅ +{bonus} pts from {completedActions.length} completed action{completedActions.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Score history sparkline */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-4">Score History</p>
        <div className="flex items-end justify-between gap-2" style={{ height: '60px' }}>
          {history.map((h, i) => {
            const height = Math.round((h.score / 100) * 50);
            const isNow = h.month === 'Now';
            return (
              <div key={i} className="flex flex-col items-center gap-1 flex-1">
                <div className="w-full flex flex-col justify-end" style={{ height: '50px' }}>
                  <div
                    className={`w-full rounded-t-sm ${isNow ? color.bg : 'bg-slate-600'} transition-all duration-500`}
                    style={{ height: `${height}px` }}
                  />
                </div>
                <span className={`text-xs ${isNow ? color.text + ' font-bold' : 'text-slate-600'}`}>
                  {h.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* What-If Simulator */}
      <WhatIfSimulator userData={state.userData} baseScore={displayScore} />

      {/* 6 Dimensions */}
      <div>
        <p className="text-sm font-semibold text-slate-300 mb-1">6 Dimensions Breakdown</p>
        <p className="text-xs text-slate-500 mb-3">Tap a dimension → expand → mark action as done to boost your score.</p>
        <ScoreBreakdown
          dimensions={dimensions}
          completedActions={completedActions}
          onToggleAction={(key) => dispatch({ type: 'TOGGLE_ACTION', payload: key })}
          confidence={confidence}
          sources={sources}
        />
      </div>

      <p className="text-xs text-slate-700 text-center pb-2">
        ⚠️ Educational only · Not SEBI-registered investment advice
      </p>
    </div>
  );
}
