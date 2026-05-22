import { useState } from 'react';
import { useApp, SCREENS } from '../../context/AppContext';
import { analyzeFinancialHealth } from '../../services/claudeService';
import ProgressBar from '../shared/ProgressBar';

const GOAL_OPTIONS = [
  { id: 'house', label: '🏠 Buy a house' },
  { id: 'retire', label: '🌅 Retire early' },
  { id: 'education', label: '🎓 Child\'s education' },
  { id: 'wedding', label: '💍 Wedding fund' },
  { id: 'travel', label: '✈️ Travel the world' },
  { id: 'business', label: '🚀 Start a business' },
  { id: 'emergency', label: '🛡️ Emergency corpus' },
  { id: 'car', label: '🚗 Buy a car' },
];

const TIMELINES = ['1–2 yrs', '3–5 yrs', '5–10 yrs', '10+ yrs'];

export default function StepGoals() {
  const { state, dispatch } = useApp();
  const [selected, setSelected] = useState(state.userData.goals);
  const [timelines, setTimelines] = useState(state.userData.goalTimelines || {});
  const [error, setError] = useState('');

  const toggleGoal = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((g) => g !== id)
        : prev.length < 3
        ? [...prev, id]
        : prev
    );
  };

  const setTimeline = (goalId, value) => {
    setTimelines((prev) => ({ ...prev, [goalId]: value }));
  };

  const handleSubmit = async () => {
    if (selected.length === 0) {
      setError('Pick at least one goal.');
      return;
    }
    // Assign default timeline to any goal without one
    const finalTimelines = { ...timelines };
    selected.forEach((id) => {
      if (!finalTimelines[id]) finalTimelines[id] = '3–5 yrs';
    });

    dispatch({ type: 'SET_GOALS', payload: { goals: selected, timelines: finalTimelines } });
    dispatch({ type: 'SET_SCREEN', payload: SCREENS.ANALYZING });

    const userData = {
      ...state.userData,
      goals: selected,
      goalTimelines: finalTimelines,
    };

    try {
      const scoreData = await analyzeFinancialHealth(userData);
      dispatch({ type: 'SET_SCORE_DATA', payload: scoreData });
      dispatch({ type: 'SET_SCREEN', payload: SCREENS.SCORE_REVEAL });
    } catch (err) {
      console.error(err);
      dispatch({ type: 'SET_SCREEN', payload: SCREENS.SCORE_REVEAL });
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <ProgressBar current={5} total={5} />

      <div className="flex-1 px-4 pt-2 pb-8 overflow-y-auto no-scrollbar">
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: SCREENS.PROTECTION })}
          className="text-slate-500 text-sm mb-3 flex items-center gap-1"
        >
          ← Back
        </button>

        <h2 className="text-2xl font-bold text-white mb-1">Financial Goals</h2>
        <p className="text-slate-400 text-sm mb-5">Pick up to 3 goals and set a target timeline for each.</p>

        {/* Goal chips */}
        <div className="grid grid-cols-2 gap-2 mb-5">
          {GOAL_OPTIONS.map((g) => {
            const isSelected = selected.includes(g.id);
            const disabled = selected.length >= 3 && !isSelected;
            return (
              <button
                key={g.id}
                onClick={() => toggleGoal(g.id)}
                disabled={disabled}
                className={`py-3 px-3 rounded-xl border text-sm font-medium text-left transition-all ${
                  isSelected
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                {g.label}
              </button>
            );
          })}
        </div>

        {/* Per-goal timeline pickers */}
        {selected.length > 0 && (
          <div className="space-y-4 mb-6">
            <p className="text-sm font-semibold text-slate-300">When do you want to achieve each goal?</p>
            {selected.map((id) => {
              const goal = GOAL_OPTIONS.find((g) => g.id === id);
              return (
                <div key={id} className="bg-slate-800 border border-slate-700 rounded-2xl p-4">
                  <p className="text-sm font-semibold text-white mb-3">{goal?.label}</p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TIMELINES.map((t) => (
                      <button
                        key={t}
                        onClick={() => setTimeline(id, t)}
                        className={`py-2 rounded-xl border text-xs font-medium transition-all ${
                          timelines[id] === t
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-slate-700 border-slate-600 text-slate-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <button
          onClick={handleSubmit}
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-emerald-500/30"
        >
          Calculate My Score ✨
        </button>

        <p className="text-xs text-slate-600 mt-3 text-center">
          ⚠️ Educational only. Not SEBI-registered investment advice.
        </p>
      </div>
    </div>
  );
}
