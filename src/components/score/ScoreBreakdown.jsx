import { useState } from 'react';
import { getDimColor } from '../../utils/scoreCalculator';

export default function ScoreBreakdown({ dimensions, completedActions = [], onToggleAction }) {
  const [expanded, setExpanded] = useState(null);

  if (!dimensions) return null;

  return (
    <div className="space-y-2">
      {Object.entries(dimensions).map(([key, dim]) => {
        const done = completedActions.includes(key);
        return (
          <div
            key={key}
            className={`rounded-2xl border overflow-hidden transition-colors ${
              done ? 'bg-emerald-950/40 border-emerald-900/60' : 'bg-slate-800 border-slate-700'
            }`}
          >
            <button
              className="w-full flex items-center gap-3 p-4"
              onClick={() => setExpanded(expanded === key ? null : key)}
            >
              <span className="text-2xl">{dim.icon || '📊'}</span>
              <div className="flex-1 text-left">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-sm font-semibold ${done ? 'text-emerald-300 line-through opacity-70' : 'text-white'}`}>
                    {dim.label || key}
                  </span>
                  <span className={`text-sm font-bold ${dim.score >= 7 ? 'text-emerald-400' : dim.score >= 5 ? 'text-amber-400' : 'text-red-400'}`}>
                    {dim.score}/10
                  </span>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${done ? 'bg-emerald-500' : getDimColor(dim.score)} transition-all duration-700`}
                    style={{ width: `${dim.score * 10}%` }}
                  />
                </div>
              </div>
              <span className="text-slate-600 text-xs ml-1">{expanded === key ? '▲' : '▼'}</span>
            </button>

            {expanded === key && (
              <div className="px-4 pb-4 border-t border-slate-700/50 pt-3">
                <p className={`text-sm leading-relaxed mb-3 ${done ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                  {dim.action}
                </p>

                <div className="flex items-center justify-between">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    done
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : dim.score >= 7
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : dim.score >= 5
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {done ? '✅ Completed' : dim.score >= 7 ? '✅ Strong' : dim.score >= 5 ? '⚠️ Improve' : '🚨 Priority fix'}
                  </div>

                  {onToggleAction && (
                    <button
                      onClick={() => onToggleAction(key)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        done
                          ? 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                          : 'bg-emerald-500 text-white hover:bg-emerald-400'
                      }`}
                    >
                      {done ? '↩ Undo' : '✓ Mark done'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
