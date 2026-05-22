import { useState } from 'react';
import { useApp, SCREENS } from '../../context/AppContext';
import ProgressBar from '../shared/ProgressBar';

const CITIES = ['Mumbai', 'Delhi NCR', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad', 'Other'];
const EMPLOYMENT = [
  { value: 'salaried', label: '💼 Salaried' },
  { value: 'self_employed', label: '🏢 Self-employed' },
  { value: 'freelancer', label: '💻 Freelancer' },
  { value: 'student', label: '🎓 Student' },
];

export default function StepBasicInfo() {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState(state.userData.basicInfo);
  const [error, setError] = useState('');

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleNext = () => {
    if (!form.name || !form.income || !form.age || !form.city || !form.employment) {
      setError('Please fill in all fields to continue.');
      return;
    }
    if (Number(form.income) <= 0) {
      setError('Enter a valid monthly income.');
      return;
    }
    if (Number(form.age) < 18 || Number(form.age) > 65) {
      setError('Please enter a valid age between 18 and 65.');
      return;
    }
    dispatch({ type: 'UPDATE_USER_DATA', section: 'basicInfo', payload: form });
    dispatch({ type: 'SET_SCREEN', payload: SCREENS.EXPENSES });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <ProgressBar current={1} total={5} />

      <div className="flex-1 px-4 pt-2 pb-8 overflow-y-auto no-scrollbar">
        <h2 className="text-2xl font-bold text-white mb-1">Basic Info</h2>
        <p className="text-slate-400 text-sm mb-6">This helps us personalise your score.</p>

        {/* Name */}
        <label className="block mb-4">
          <span className="text-sm font-semibold text-slate-300 mb-2 block">Your first name</span>
          <input
            type="text"
            placeholder="e.g. Arjun"
            value={form.name || ''}
            onChange={(e) => set('name', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-colors"
          />
        </label>

        {/* Monthly Income */}
        <label className="block mb-4">
          <span className="text-sm font-semibold text-slate-300 mb-2 block">Monthly take-home income (₹)</span>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">₹</span>
            <input
              type="number"
              inputMode="numeric"
              placeholder="e.g. 75,000"
              value={form.income}
              onChange={(e) => set('income', e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl pl-8 pr-4 py-3 text-white placeholder-slate-600 outline-none transition-colors text-lg font-semibold"
            />
          </div>
        </label>

        {/* Age */}
        <label className="block mb-4">
          <span className="text-sm font-semibold text-slate-300 mb-2 block">Your age</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder="e.g. 28"
            value={form.age}
            onChange={(e) => set('age', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-colors"
          />
        </label>

        {/* City */}
        <label className="block mb-4">
          <span className="text-sm font-semibold text-slate-300 mb-2 block">City</span>
          <select
            value={form.city}
            onChange={(e) => set('city', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl px-4 py-3 text-white outline-none transition-colors appearance-none"
          >
            <option value="">Select city</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

        {/* Employment */}
        <div className="mb-6">
          <span className="text-sm font-semibold text-slate-300 mb-2 block">Employment status</span>
          <div className="grid grid-cols-2 gap-2">
            {EMPLOYMENT.map((e) => (
              <button
                key={e.value}
                onClick={() => set('employment', e.value)}
                className={`py-3 rounded-xl border text-sm font-medium transition-all ${
                  form.employment === e.value
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                {e.label}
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
