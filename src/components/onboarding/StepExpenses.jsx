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

export default function StepExpenses() {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState(state.userData.expenses);
  const [error, setError] = useState('');

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const total = (Number(form.rent) || 0) + (Number(form.other) || 0) + (Number(form.family) || 0);
  const income = Number(state.userData.basicInfo.income) || 1;
  const savingsRate = Math.max(0, Math.round(((income - total) / income) * 100));

  const handleNext = () => {
    if (total >= income) {
      setError('Total expenses can\'t exceed your income.');
      return;
    }
    setError('');
    dispatch({ type: 'UPDATE_USER_DATA', section: 'expenses', payload: form });
    dispatch({ type: 'SET_SCREEN', payload: SCREENS.INVESTMENTS });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <ProgressBar current={2} total={5} />

      <div className="flex-1 px-4 pt-2 pb-8 overflow-y-auto no-scrollbar">
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: SCREENS.BASIC_INFO })}
          className="text-slate-500 text-sm mb-3 flex items-center gap-1"
        >
          ← Back
        </button>

        <h2 className="text-2xl font-bold text-white mb-1">Monthly Expenses</h2>
        <p className="text-slate-400 text-sm mb-6">Enter your fixed monthly outflows.</p>

        <RupeeInput
          label="Rent / Home loan EMI"
          hint="What you pay monthly for housing"
          value={form.rent}
          onChange={(v) => set('rent', v)}
        />
        <RupeeInput
          label="Other fixed expenses"
          hint="Utilities, subscriptions, transport, food"
          value={form.other}
          onChange={(v) => set('other', v)}
        />
        <RupeeInput
          label="Family financial obligations"
          hint="Supporting parents or dependents (0 if none)"
          value={form.family}
          onChange={(v) => set('family', v)}
        />

        {/* Live savings rate preview */}
        {total > 0 && (
          <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-slate-400">Total expenses</span>
              <span className="text-white font-bold">₹{total.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-slate-400">Savings rate</span>
              <span className={`font-bold ${savingsRate >= 20 ? 'text-emerald-400' : savingsRate >= 10 ? 'text-amber-400' : 'text-red-400'}`}>
                {savingsRate}%
              </span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  savingsRate >= 20 ? 'bg-emerald-500' : savingsRate >= 10 ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(100, savingsRate)}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {savingsRate >= 20 ? '✅ Great savings rate!' : savingsRate >= 10 ? '⚠️ Aim for 20%+ savings rate' : '❌ High expense ratio — this will lower your score'}
            </p>
          </div>
        )}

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
