import { useState, useMemo } from 'react';
import { calculateLocalScore, getScoreColor } from '../../utils/scoreCalculator';

function Toggle({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-slate-300">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full transition-colors duration-300 relative shrink-0 ${value ? 'bg-emerald-500' : 'bg-slate-600'}`}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${value ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  );
}

export default function WhatIfSimulator({ userData, baseScore }) {
  const income = Number(userData.basicInfo.income) || 50000;
  const totalExpenses =
    (Number(userData.expenses.rent) || 0) +
    (Number(userData.expenses.other) || 0) +
    (Number(userData.expenses.family) || 0);

  const [sip, setSip] = useState(Number(userData.investments.sip) || 0);
  const [fundRupees, setFundRupees] = useState(
    Math.round((userData.protection.emergencyMonths || 0) * totalExpenses)
  );
  const [hasHealth, setHasHealth] = useState(userData.protection.hasHealth || false);
  const [hasTerm, setHasTerm] = useState(userData.protection.hasTerm || false);

  const hypotheticalScore = useMemo(() => {
    const months = totalExpenses > 0 ? fundRupees / totalExpenses : 0;
    const hypo = {
      ...userData,
      investments: { ...userData.investments, sip: String(sip) },
      protection: { ...userData.protection, emergencyMonths: months, hasHealth, hasTerm },
    };
    return calculateLocalScore(hypo).overallScore;
  }, [sip, fundRupees, hasHealth, hasTerm, userData]);

  const delta = hypotheticalScore - baseScore;
  const baseColor = getScoreColor(baseScore);
  const hypoColor = getScoreColor(hypotheticalScore);
  const changed = delta !== 0;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-bold text-white">What-If Simulator</p>
          <p className="text-xs text-slate-500 mt-0.5">Adjust values to see score impact</p>
        </div>
        {/* Score delta badge */}
        <div className="text-right">
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-black ${baseColor.text} opacity-50`}>{baseScore}</span>
            {changed && (
              <>
                <span className="text-slate-500 text-sm">→</span>
                <span className={`text-2xl font-black ${hypoColor.text}`}>{hypotheticalScore}</span>
              </>
            )}
          </div>
          {changed && (
            <span className={`text-xs font-bold ${delta > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {delta > 0 ? '+' : ''}{delta} pts
            </span>
          )}
        </div>
      </div>

      {/* SIP slider */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-400">Monthly SIP</span>
          <span className="text-xs font-bold text-white">₹{sip.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={0}
          max={Math.round(income * 0.5)}
          step={500}
          value={sip}
          onChange={(e) => setSip(Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-slate-600 mt-0.5">
          <span>₹0</span>
          <span className="text-slate-500">20% = ₹{Math.round(income * 0.2).toLocaleString('en-IN')}</span>
          <span>₹{Math.round(income * 0.5).toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Emergency fund slider */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-400">Emergency Fund</span>
          <span className="text-xs font-bold text-white">
            ₹{fundRupees.toLocaleString('en-IN')}
            {totalExpenses > 0 && (
              <span className="text-slate-500 font-normal ml-1">
                ({(fundRupees / totalExpenses).toFixed(1)} mo)
              </span>
            )}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={totalExpenses * 12}
          step={Math.max(1000, Math.round(totalExpenses / 4))}
          value={fundRupees}
          onChange={(e) => setFundRupees(Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-slate-600 mt-0.5">
          <span>₹0</span>
          <span className="text-slate-500">6 mo = ₹{(totalExpenses * 6).toLocaleString('en-IN')}</span>
          <span>₹{(totalExpenses * 12).toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Insurance toggles */}
      <div className="border-t border-slate-700 pt-3 space-y-1">
        <Toggle label="🏥 Health Insurance" value={hasHealth} onChange={setHasHealth} />
        <Toggle label="🛡️ Term Life Insurance" value={hasTerm} onChange={setHasTerm} />
      </div>

      {/* Motivational message */}
      {delta > 0 && (
        <div className="mt-3 bg-emerald-950/60 border border-emerald-900/60 rounded-xl p-3">
          <p className="text-xs text-emerald-400 font-medium">
            💡 These changes could improve your score by <span className="font-bold">+{delta} points</span>. That moves you from <span className="font-bold">{baseColor.text.replace('text-', '').replace('-400', '')}</span> to <span className="font-bold">{hypoColor.text.replace('text-', '').replace('-400', '')}</span>.
          </p>
        </div>
      )}
      {delta === 0 && (
        <p className="text-xs text-slate-600 mt-3 text-center">Adjust values above to simulate score changes</p>
      )}
    </div>
  );
}
