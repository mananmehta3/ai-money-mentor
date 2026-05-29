import { useState } from 'react';

const COLORS = {
  High: { bg: 'bg-red-950/60', border: 'border-red-900/60', badge: 'bg-red-500/20 text-red-400', dot: 'bg-red-400' },
  Medium: { bg: 'bg-amber-950/60', border: 'border-amber-900/60', badge: 'bg-amber-500/20 text-amber-400', dot: 'bg-amber-400' },
  Low: { bg: 'bg-slate-800', border: 'border-slate-700', badge: 'bg-slate-700 text-slate-400', dot: 'bg-slate-500' },
};

export default function ActionCard({ action, priority = 'High', scoreImpact, confidence, sources }) {
  const [feedback, setFeedback] = useState(null); // null | 'up' | 'down' | 'skip'

  const c = COLORS[priority] || COLORS.Low;

  if (feedback === 'skip') {
    return (
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 text-center">
        <p className="text-slate-500 text-sm">Skipped — noted that this doesn't apply to you.</p>
      </div>
    );
  }

  const showLowConfidence = confidence !== undefined && confidence < 60;

  return (
    <div className={`${c.bg} ${c.border} border rounded-2xl p-4`}>
      {/* Priority + score impact */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${c.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
          {priority} priority
        </span>
        {scoreImpact && (
          <span className="text-xs font-bold text-emerald-400">{scoreImpact} pts</span>
        )}
      </div>

      {/* Action text or low-confidence fallback */}
      {showLowConfidence ? (
        <div className="bg-slate-700/50 rounded-xl p-3 mb-2">
          <p className="text-xs text-amber-400 font-semibold mb-1">⚠️ Limited data</p>
          <p className="text-sm text-slate-400 leading-relaxed">
            We don't have enough data to advise on this yet. Manually check:{' '}
            <span className="text-slate-300">income → expenses → emergency fund → SIP.</span>
          </p>
        </div>
      ) : (
        <p className="text-sm text-white leading-relaxed mb-2">{action}</p>
      )}

      {/* Confidence indicator */}
      {confidence !== undefined && !showLowConfidence && (
        <p className="text-xs text-slate-600 mb-2">
          ~{confidence}% confidence · Based on your {sources?.slice(0, 3).join(', ')} data
        </p>
      )}

      {/* Feedback + SEBI */}
      <div className="border-t border-white/10 pt-2.5 mt-2">
        {feedback === null ? (
          <div className="flex items-center justify-between">
            <button
              onClick={() => setFeedback('skip')}
              className="text-xs text-slate-400 hover:text-white underline underline-offset-2 transition-colors"
            >
              Doesn't apply to me
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 font-medium">Helpful?</span>
              <button
                onClick={() => setFeedback('up')}
                className="text-base hover:scale-125 transition-transform active:scale-110"
              >
                👍
              </button>
              <button
                onClick={() => setFeedback('down')}
                className="text-base hover:scale-125 transition-transform active:scale-110"
              >
                👎
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-emerald-400 text-center">✓ Thanks for your feedback</p>
        )}
        <p className="text-xs text-slate-700 text-center mt-1.5">Educational only · Not SEBI-registered advice</p>
      </div>
    </div>
  );
}
