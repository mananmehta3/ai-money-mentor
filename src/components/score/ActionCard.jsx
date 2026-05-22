export default function ActionCard({ action, priority = 'High', scoreImpact }) {
  const colors = {
    High: { bg: 'bg-red-950/60', border: 'border-red-900/60', badge: 'bg-red-500/20 text-red-400', dot: 'bg-red-400' },
    Medium: { bg: 'bg-amber-950/60', border: 'border-amber-900/60', badge: 'bg-amber-500/20 text-amber-400', dot: 'bg-amber-400' },
    Low: { bg: 'bg-slate-800', border: 'border-slate-700', badge: 'bg-slate-700 text-slate-400', dot: 'bg-slate-500' },
  };
  const c = colors[priority] || colors.Low;

  return (
    <div className={`${c.bg} ${c.border} border rounded-2xl p-4`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${c.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
          {priority} priority
        </span>
        {scoreImpact && (
          <span className="text-xs font-bold text-emerald-400">{scoreImpact} pts</span>
        )}
      </div>
      <p className="text-sm text-white leading-relaxed">{action}</p>
    </div>
  );
}
