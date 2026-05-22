import { useState } from 'react';
import { useApp, SCREENS } from '../../context/AppContext';
import ProgressBar from '../shared/ProgressBar';

function RupeeInput({ label, hint, value, onChange }) {
  return (
    <label className="block mb-4">
      <span className="text-sm font-semibold text-slate-300 mb-1 block">{label}</span>
      {hint && <span className="text-xs text-slate-500 mb-2 block">{hint}</span>}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">₹</span>
        <input
          type="number"
          inputMode="numeric"
          placeholder="0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl pl-8 pr-4 py-3 text-white placeholder-slate-600 outline-none transition-colors"
        />
      </div>
    </label>
  );
}

export default function StepInvestments() {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState(state.userData.investments);
  const [error, setError] = useState('');

  const set = (key, val) => {
    const clean = Number(val) < 0 ? '0' : val;
    setForm((f) => ({ ...f, [key]: clean }));
  };
  const income = Number(state.userData.basicInfo.income) || 1;
  const totalExpenses =
    (Number(state.userData.expenses.rent) || 0) +
    (Number(state.userData.expenses.other) || 0) +
    (Number(state.userData.expenses.family) || 0);
  const monthlySavings = income - totalExpenses;
  const sipPct = form.sip ? Math.round((Number(form.sip) / income) * 100) : 0;

  const handleNext = () => {
    if (Number(form.sip) > monthlySavings) {
      setError(`SIP can't exceed your monthly savings of ₹${monthlySavings.toLocaleString('en-IN')}.`);
      return;
    }
    setError('');
    dispatch({ type: 'UPDATE_USER_DATA', section: 'investments', payload: form });
    dispatch({ type: 'SET_SCREEN', payload: SCREENS.PROTECTION });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <ProgressBar current={3} total={5} />

      <div className="flex-1 px-4 pt-2 pb-8 overflow-y-auto no-scrollbar">
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: SCREENS.EXPENSES })}
          className="text-slate-500 text-sm mb-3 flex items-center gap-1"
        >
          ← Back
        </button>

        <h2 className="text-2xl font-bold text-white mb-1">Investments</h2>
        <p className="text-slate-400 text-sm mb-6">Tell us how you're growing your money.</p>

        <RupeeInput
          label="Monthly SIP / Mutual fund investment"
          hint="Total amount auto-debited for mutual funds each month"
          value={form.sip}
          onChange={(v) => set('sip', v)}
        />

        {form.sip > 0 && (
          <div className="mb-4 -mt-2 px-1">
            <p className={`text-xs font-medium ${sipPct >= 20 ? 'text-emerald-400' : sipPct >= 10 ? 'text-amber-400' : 'text-slate-500'}`}>
              {sipPct}% of income → {sipPct >= 20 ? '✅ Excellent!' : sipPct >= 10 ? '⚠️ Good, target 20%' : '🎯 Target: 20% of income'}
            </p>
          </div>
        )}

        <RupeeInput
          label="Current stock / MF portfolio value"
          hint="Total market value of all your equity holdings"
          value={form.stocks}
          onChange={(v) => set('stocks', v)}
        />

        <RupeeInput
          label="FD / RD balance"
          hint="Total fixed deposit or recurring deposit balance"
          value={form.fd}
          onChange={(v) => set('fd', v)}
        />

        {/* PPF toggle */}
        <div className="mb-6">
          <span className="text-sm font-semibold text-slate-300 mb-3 block">
            PPF / NPS enrolled?
            <span className="text-xs text-slate-500 font-normal ml-1">(Tax-saving instruments)</span>
          </span>
          <div className="flex gap-3">
            {[true, false].map((val) => (
              <button
                key={String(val)}
                onClick={() => set('ppf', val)}
                className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-all ${
                  form.ppf === val
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                {val ? '✅ Yes' : '❌ No'}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <button
          onClick={handleNext}
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white font-bold py-4 rounded-2xl transition-all"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
