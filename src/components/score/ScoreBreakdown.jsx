import { useState } from 'react';
import { getDimColor } from '../../utils/scoreCalculator';

export default function ScoreBreakdown({ dimensions, completedActions = [], onToggleAction, confidence, sources }) {
  const [expanded, setExpanded] = useState(null);
  const [feedbacks, setFeedbacks] = useState({});
  const [dismissed, setDismissed] = useState({});

  if (!dimensions) return null;

  const showLowConfidence = confidence !== undefined && confidence < 60;

  return (
    <div className="space-y-2">
      {Object.entries(dimensions).map(([key, dim]) => {
        const done = completedActions.includes(key);
        const fb = feedbacks[key];
        const isDismissed = dismissed[key];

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
                {/* Action text or low-confidence fallback */}
                {showLowConfidence ? (
                  <div className="bg-slate-700/50 rounded-xl p-3 mb-3">
                    <p className="text-xs text-amber-400 font-semibold mb-1">⚠️ Limited data</p>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      We don't have enough data to advise on this yet. Manually check:{' '}
                      <span className="text-slate-300">income → expenses → emergency fund → SIP.</span>
                    </p>
                  </div>
                ) : isDismissed ? (
                  <p className="text-sm text-slate-600 italic mb-3">Skipped — noted that this doesn't apply to you.</p>
                ) : (
                  <p className={`text-sm leading-relaxed mb-1 ${done ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                    {dim.action}
                  </p>
                )}

                {/* Confidence */}
                {confidence !== undefined && !showLowConfidence && (
                  <p className="text-xs text-slate-600 mb-3">
                    ~{confidence}% confidence · Based on your {sources?.slice(0, 3).join(', ')} data
                  </p>
                )}

                <div className="flex items-center justify-between mb-2">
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

                {/* Feedback row */}
                <div className="border-t border-slate-700/50 pt-2.5">
                  {fb == null && !isDismissed ? (
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setDismissed((d) => ({ ...d, [key]: true }))}
                        className="text-xs text-slate-400 hover:text-white underline underline-offset-2 transition-colors"
                      >
                        Doesn't apply to me
                      </button>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-300 font-medium">Helpful?</span>
                        <button onClick={() => setFeedbacks((f) => ({ ...f, [key]: 'up' }))} className="text-base hover:scale-125 transition-transform">👍</button>
                        <button onClick={() => setFeedbacks((f) => ({ ...f, [key]: 'down' }))} className="text-base hover:scale-125 transition-transform">👎</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-400 text-center">✓ Thanks for your feedback</p>
                  )}
                  <p className="text-xs text-slate-700 text-center mt-1.5">Educational only · Not SEBI-registered advice</p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
