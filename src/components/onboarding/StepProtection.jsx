import { useState } from 'react';
import { useApp, SCREENS } from '../../context/AppContext';
import ProgressBar from '../shared/ProgressBar';

function ToggleCard({ label, desc, value, onChange }) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between bg-slate-800 border border-slate-700 rounded-xl p-4">
        <div>
          <div className="text-sm font-semibold text-white">{label}</div>
          <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
        </div>
        <button
          onClick={() => onChange(!value)}
          className={`w-12 h-6 rounded-full transition-colors duration-300 relative ${value ? 'bg-emerald-500' : 'bg-slate-600'}`}
        >
          <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${value ? 'left-7' : 'left-1'}`} />
        </button>
      </div>
    </div>
  );
}

export default function StepProtection() {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState(state.userData.protection);
  const [fundRupees, setFundRupees] = useState(
    state.userData.protection.emergencyMonths
      ? String(
          state.userData.protection.emergencyMonths *
            ((Number(state.userData.expenses.rent) || 0) +
              (Number(state.userData.expenses.other) || 0) +
              (Number(state.userData.expenses.family) || 0))
        )
      : ''
  );

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const totalExpenses =
    (Number(state.userData.expenses.rent) || 0) +
    (Number(state.userData.expenses.other) || 0) +
    (Number(state.userData.expenses.family) || 0);

  const target = totalExpenses * 6;
  const saved = Number(fundRupees) || 0;
  const monthsCovered = totalExpenses > 0 ? saved / totalExpenses : 0;
  const progressPct = Math.min(100, (monthsCovered / 6) * 100);

  const handleFundChange = (val) => {
    const clean = Number(val) < 0 ? '0' : val;
    setFundRupees(clean);
    const months = totalExpenses > 0 ? (Number(clean) || 0) / totalExpenses : 0;
    set('emergencyMonths', Math.round(months * 10) / 10);
  };

  const handleNext = () => {
    dispatch({ type: 'UPDATE_USER_DATA', section: 'protection', payload: form });
    dispatch({ type: 'SET_SCREEN', payload: SCREENS.GOALS });
  };

  const statusColor =
    monthsCovered >= 6 ? 'text-emerald-400' : monthsCovered >= 3 ? 'text-amber-400' : 'text-red-400';
  const barColor =
    monthsCovered >= 6 ? 'bg-emerald-500' : monthsCovered >= 3 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <ProgressBar current={4} total={5} />

      <div className="flex-1 px-4 pt-2 pb-8 overflow-y-auto no-scrollbar">
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: SCREENS.INVESTMENTS })}
          className="text-slate-500 text-sm mb-3 flex items-center gap-1"
        >
          ← Back
        </button>

        <h2 className="text-2xl font-bold text-white mb-1">Protection</h2>
        <p className="text-slate-400 text-sm mb-6">How well are you protected against life's surprises?</p>

        {/* Emergency fund — rupee input */}
        <div className="mb-6">
          <label className="block mb-2">
            <span className="text-sm font-semibold text-slate-300">🛡️ Emergency fund savings</span>
            <span className="text-xs text-slate-500 block mt-0.5">Total liquid savings set aside for emergencies (FD, savings account, liquid fund)</span>
          </label>

          <div className="relative mb-4">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">₹</span>
            <input
              type="number"
              inputMode="numeric"
              placeholder="e.g. 1,50,000"
              value={fundRupees}
              onChange={(e) => handleFundChange(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl pl-8 pr-4 py-3 text-white placeholder-slate-600 outline-none transition-colors text-lg font-semibold"
            />
          </div>

          {/* Progress toward 6-month target */}
          <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-slate-400">Coverage</span>
              <span className={`text-sm font-bold ${statusColor}`}>
                {monthsCovered > 0 ? `${monthsCovered.toFixed(1)} months` : '—'}
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-3">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Milestone markers */}
            <div className="flex justify-between text-xs text-slate-600 mb-3">
              <span>0</span>
              <span className={monthsCovered >= 3 ? 'text-amber-400 font-semibold' : ''}>3 months</span>
              <span className={monthsCovered >= 6 ? 'text-emerald-400 font-semibold' : ''}>6 months ✓</span>
            </div>

            <div className="flex justify-between items-center border-t border-slate-700 pt-3">
              <span className="text-xs text-slate-500">Target (6 months)</span>
              <span className="text-xs font-semibold text-emerald-400">
                ₹{target > 0 ? target.toLocaleString('en-IN') : '—'}
              </span>
            </div>

            {target > 0 && saved < target && (
              <div className="mt-2 flex justify-between items-center">
                <span className="text-xs text-slate-500">Still needed</span>
                <span className="text-xs font-semibold text-amber-400">
                  ₹{Math.max(0, target - saved).toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>

          {/* Status message */}
          {saved > 0 && (
            <p className={`text-xs mt-2 font-medium ${statusColor}`}>
              {monthsCovered >= 6
                ? '✅ Great! You have a solid emergency fund.'
                : monthsCovered >= 3
                ? '⚠️ Good start — aim for 6 months for full protection.'
                : '🚨 Less than 3 months is financially risky.'}
            </p>
          )}
        </div>

        {/* Insurance toggles */}
        <ToggleCard
          label="🏥 Health Insurance"
          desc="Mediclaim / employer health cover active"
          value={form.hasHealth}
          onChange={(v) => set('hasHealth', v)}
        />
        <ToggleCard
          label="🛡️ Term Life Insurance"
          desc="Pure term plan (not ULIP or endowment)"
          value={form.hasTerm}
          onChange={(v) => set('hasTerm', v)}
        />

        <button
          onClick={handleNext}
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white font-bold py-4 rounded-2xl transition-all mt-4"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
