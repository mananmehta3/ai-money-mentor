import { useState, useMemo } from 'react';

function sipForGoal(target, years, annualRate) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return target / n;
  return (target * r) / ((Math.pow(1 + r, n) - 1) * (1 + r));
}

function futureValueOfSip(monthly, years, annualRate) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

function formatCrore(n) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export default function SIPCalculator({ onBack }) {
  const [mode, setMode] = useState('goal'); // 'goal' | 'growth'

  // Goal mode
  const [targetAmount, setTargetAmount] = useState('');
  const [targetYears, setTargetYears] = useState(10);
  const [goalRate, setGoalRate] = useState(12);

  // Growth mode
  const [monthlySip, setMonthlySip] = useState('');
  const [growthYears, setGrowthYears] = useState(10);
  const [growthRate, setGrowthRate] = useState(12);

  const goalResult = useMemo(() => {
    const t = Number(targetAmount);
    if (!t || t <= 0) return null;
    const sip = sipForGoal(t, targetYears, goalRate);
    const invested = sip * targetYears * 12;
    return { sip: Math.ceil(sip), invested, gain: t - invested };
  }, [targetAmount, targetYears, goalRate]);

  const growthResult = useMemo(() => {
    const p = Number(monthlySip);
    if (!p || p <= 0) return null;
    const fv = futureValueOfSip(p, growthYears, growthRate);
    const invested = p * growthYears * 12;
    return { fv, invested, gain: fv - invested };
  }, [monthlySip, growthYears, growthRate]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="px-4 pt-6 pb-3 flex items-center gap-3 border-b border-slate-800">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white text-sm flex items-center gap-1 transition-colors"
        >
          ← Back
        </button>
        <h1 className="text-lg font-bold text-white">SIP Calculator</h1>
      </div>

      <div className="flex-1 px-4 py-5 overflow-y-auto no-scrollbar space-y-5">
        {/* Mode toggle */}
        <div className="flex bg-slate-800 rounded-xl p-1">
          {[['goal', '🎯 Reach a goal'], ['growth', '📈 Grow a SIP']].map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === m ? 'bg-emerald-500 text-white' : 'text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === 'goal' ? (
          <div className="space-y-5">
            {/* Target amount */}
            <div>
              <label className="text-sm font-semibold text-slate-300 block mb-2">I want to save</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">₹</span>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 50,00,000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl pl-8 pr-4 py-3 text-white text-lg font-bold placeholder-slate-600 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Timeline */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-semibold text-slate-300">In</label>
                <span className="text-sm font-bold text-white">{targetYears} years</span>
              </div>
              <input type="range" min={1} max={30} value={targetYears} onChange={(e) => setTargetYears(Number(e.target.value))} className="w-full" />
              <div className="flex justify-between text-xs text-slate-600 mt-1"><span>1 yr</span><span>30 yrs</span></div>
            </div>

            {/* Expected return */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-semibold text-slate-300">Expected annual return</label>
                <span className="text-sm font-bold text-white">{goalRate}%</span>
              </div>
              <input type="range" min={6} max={18} step={0.5} value={goalRate} onChange={(e) => setGoalRate(Number(e.target.value))} className="w-full" />
              <div className="flex justify-between text-xs text-slate-600 mt-1"><span>6% (FD)</span><span>12% (Equity)</span><span>18%</span></div>
            </div>

            {/* Result */}
            {goalResult && (
              <div className="bg-emerald-950/60 border border-emerald-900/60 rounded-2xl p-5">
                <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider mb-3">Monthly SIP needed</p>
                <p className="text-4xl font-black text-white mb-4">
                  ₹{goalResult.sip.toLocaleString('en-IN')}
                  <span className="text-lg text-slate-400 font-normal">/mo</span>
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total invested</span>
                    <span className="text-white font-semibold">{formatCrore(goalResult.invested)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Gains (returns)</span>
                    <span className="text-emerald-400 font-semibold">+{formatCrore(Math.max(0, goalResult.gain))}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-700 pt-2">
                    <span className="text-slate-400">Target corpus</span>
                    <span className="text-white font-bold">{formatCrore(Number(targetAmount))}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Monthly SIP */}
            <div>
              <label className="text-sm font-semibold text-slate-300 block mb-2">I will invest monthly</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">₹</span>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 5,000"
                  value={monthlySip}
                  onChange={(e) => setMonthlySip(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl pl-8 pr-4 py-3 text-white text-lg font-bold placeholder-slate-600 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Timeline */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-semibold text-slate-300">For</label>
                <span className="text-sm font-bold text-white">{growthYears} years</span>
              </div>
              <input type="range" min={1} max={30} value={growthYears} onChange={(e) => setGrowthYears(Number(e.target.value))} className="w-full" />
              <div className="flex justify-between text-xs text-slate-600 mt-1"><span>1 yr</span><span>30 yrs</span></div>
            </div>

            {/* Expected return */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-semibold text-slate-300">Expected annual return</label>
                <span className="text-sm font-bold text-white">{growthRate}%</span>
              </div>
              <input type="range" min={6} max={18} step={0.5} value={growthRate} onChange={(e) => setGrowthRate(Number(e.target.value))} className="w-full" />
              <div className="flex justify-between text-xs text-slate-600 mt-1"><span>6%</span><span>12%</span><span>18%</span></div>
            </div>

            {/* Result */}
            {growthResult && (
              <div className="bg-emerald-950/60 border border-emerald-900/60 rounded-2xl p-5">
                <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider mb-3">You'll grow to</p>
                <p className="text-4xl font-black text-white mb-4">{formatCrore(growthResult.fv)}</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total invested</span>
                    <span className="text-white font-semibold">{formatCrore(growthResult.invested)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Gains (returns)</span>
                    <span className="text-emerald-400 font-semibold">+{formatCrore(Math.max(0, growthResult.gain))}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-700 pt-2">
                    <span className="text-slate-400">Wealth multiplier</span>
                    <span className="text-white font-bold">
                      {growthResult.invested > 0 ? (growthResult.fv / growthResult.invested).toFixed(1) : '—'}×
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="text-xs text-slate-700 text-center pb-4">Returns are estimates. Actual returns may vary.</p>
      </div>
    </div>
  );
}
