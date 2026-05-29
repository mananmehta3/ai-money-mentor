import { useState } from 'react';
import { useApp, SCREENS } from '../context/AppContext';
import { getScoreColor, calculateLocalScore } from '../utils/scoreCalculator';
import { analyzeFinancialHealth } from '../services/claudeService';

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

const TIMELINES = ['1–2 years', '3–5 years', '5–10 years', '10+ years'];

const EMPLOYMENT_LABELS = {
  salaried: 'Salaried',
  self_employed: 'Self-employed',
  freelancer: 'Freelancer',
  student: 'Student',
};

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between items-center py-3 border-b border-slate-700/50 last:border-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-semibold text-white text-right max-w-[55%]">{value}</span>
    </div>
  );
}

function RupeeField({ label, hint, value, onChange }) {
  return (
    <div className="mb-3">
      <label className="text-xs text-slate-400 block mb-1">{label}</label>
      {hint && <span className="text-xs text-slate-600 block mb-1">{hint}</span>}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-slate-700 border border-slate-600 focus:border-emerald-500 rounded-xl pl-7 pr-3 py-2.5 text-white text-sm outline-none transition-colors"
        />
      </div>
    </div>
  );
}

function Toggle({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-slate-700/50 last:border-0">
      <span className="text-sm text-slate-300">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full transition-colors duration-300 relative ${value ? 'bg-emerald-500' : 'bg-slate-600'}`}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${value ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  );
}

export default function ProfileTab() {
  const { state, dispatch } = useApp();
  const { basicInfo, expenses, investments, protection, goals } = state.userData;
  const scoreData = state.scoreData || calculateLocalScore(state.userData);
  const color = getScoreColor(scoreData.overallScore);

  // Financial details edit state
  const [editingFinancials, setEditingFinancials] = useState(false);
  const [draftBasic, setDraftBasic] = useState({ ...basicInfo });
  const [draftExpenses, setDraftExpenses] = useState({ ...expenses });
  const [draftInvestments, setDraftInvestments] = useState({ ...investments });
  const [draftProtection, setDraftProtection] = useState({ ...protection });
  const [draftFundRupees, setDraftFundRupees] = useState(() => {
    const exp = (Number(expenses.rent) || 0) + (Number(expenses.other) || 0) + (Number(expenses.family) || 0);
    return exp > 0 ? String(Math.round(protection.emergencyMonths * exp)) : '';
  });

  // Goals edit state
  const [editingGoals, setEditingGoals] = useState(false);
  const [draftGoals, setDraftGoals] = useState(goals);
  const [draftTimelines, setDraftTimelines] = useState(state.userData.goalTimelines || {});

  const [nudgesOn, setNudgesOn] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  const income = Number(basicInfo.income) || 0;
  const totalExpenses = (Number(expenses.rent) || 0) + (Number(expenses.other) || 0) + (Number(expenses.family) || 0);
  const savings = income - totalExpenses;

  // Financials save/cancel
  const saveFinancials = async () => {
    const draftTotal =
      (Number(draftExpenses.rent) || 0) +
      (Number(draftExpenses.other) || 0) +
      (Number(draftExpenses.family) || 0);
    const months = draftTotal > 0 ? (Number(draftFundRupees) || 0) / draftTotal : 0;
    const updatedProtection = { ...draftProtection, emergencyMonths: Math.round(months * 10) / 10 };

    dispatch({ type: 'UPDATE_USER_DATA', section: 'basicInfo', payload: draftBasic });
    dispatch({ type: 'UPDATE_USER_DATA', section: 'expenses', payload: draftExpenses });
    dispatch({ type: 'UPDATE_USER_DATA', section: 'investments', payload: draftInvestments });
    dispatch({ type: 'UPDATE_USER_DATA', section: 'protection', payload: updatedProtection });

    setEditingFinancials(false);
    setRecalculating(true);

    const updatedUserData = {
      ...state.userData,
      basicInfo: draftBasic,
      expenses: draftExpenses,
      investments: draftInvestments,
      protection: updatedProtection,
    };

    try {
      const newScore = await analyzeFinancialHealth(updatedUserData);
      dispatch({ type: 'SET_SCORE_DATA', payload: newScore });
    } catch {
      dispatch({ type: 'SET_SCORE_DATA', payload: calculateLocalScore(updatedUserData) });
    } finally {
      setRecalculating(false);
    }
  };

  const cancelFinancials = () => {
    setDraftBasic({ ...basicInfo });
    setDraftExpenses({ ...expenses });
    setDraftInvestments({ ...investments });
    setDraftProtection({ ...protection });
    setEditingFinancials(false);
  };

  // Goals save/cancel
  const setDraftTimeline = (goalId, value) => setDraftTimelines((prev) => ({ ...prev, [goalId]: value }));

  const saveGoals = () => {
    const finalTimelines = { ...draftTimelines };
    draftGoals.forEach((id) => { if (!finalTimelines[id]) finalTimelines[id] = '3–5 years'; });
    dispatch({ type: 'SET_GOALS', payload: { goals: draftGoals, timelines: finalTimelines } });
    setEditingGoals(false);
  };

  const cancelGoals = () => {
    setDraftGoals(goals);
    setDraftTimelines(state.userData.goalTimelines || {});
    setEditingGoals(false);
  };

  const handleReset = () => {
    if (window.confirm('This will reset all your data and restart onboarding. Continue?')) {
      dispatch({ type: 'RESET' });
      dispatch({ type: 'SET_SCREEN', payload: SCREENS.WELCOME });
    }
  };

  // Compute draft totals for live preview
  const draftTotal =
    (Number(draftExpenses.rent) || 0) +
    (Number(draftExpenses.other) || 0) +
    (Number(draftExpenses.family) || 0);
  const draftSavings = (Number(draftBasic.income) || 0) - draftTotal;
  const draftMonths = draftTotal > 0 ? (Number(draftFundRupees) || 0) / draftTotal : 0;

  return (
    <div className="px-4 py-6 space-y-4">
      <h1 className="text-xl font-bold text-white">Profile</h1>

      {/* Score summary */}
      <div className="bg-slate-800 border border-slate-700 rounded-3xl p-5 flex items-center gap-4">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-black ${color.text} bg-slate-700 relative`}>
          {recalculating ? (
            <div className="absolute inset-0 rounded-2xl flex items-center justify-center bg-slate-700">
              <div className="w-6 h-6 rounded-full border-2 border-slate-500 border-t-emerald-400 animate-spin-slow" />
            </div>
          ) : scoreData.overallScore}
        </div>
        <div>
          <p className="text-white font-bold text-lg">{basicInfo.name || 'My Profile'}</p>
          <p className="text-slate-400 text-sm">
            {basicInfo.employment ? EMPLOYMENT_LABELS[basicInfo.employment] : 'Financial Profile'} · {basicInfo.city}
          </p>
          {recalculating ? (
            <p className="text-xs text-emerald-400 mt-0.5 animate-pulse">Recalculating score…</p>
          ) : (
            <p className="text-xs text-slate-500 mt-0.5">Age {basicInfo.age} · {goals.length} goal{goals.length !== 1 ? 's' : ''} set</p>
          )}
        </div>
      </div>

      {/* Financial Details */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Financial Details</p>
          {!editingFinancials ? (
            <button onClick={() => setEditingFinancials(true)} className="text-xs text-emerald-400 font-semibold">
              Edit
            </button>
          ) : (
            <div className="flex gap-3">
              <button onClick={cancelFinancials} className="text-xs text-slate-500 font-semibold">Cancel</button>
              <button onClick={saveFinancials} className="text-xs text-emerald-400 font-semibold">Save</button>
            </div>
          )}
        </div>

        {!editingFinancials ? (
          <>
            <InfoRow label="Monthly Income" value={income ? `₹${income.toLocaleString('en-IN')}` : null} />
            <InfoRow label="Monthly Expenses" value={totalExpenses ? `₹${totalExpenses.toLocaleString('en-IN')}` : null} />
            <InfoRow label="Monthly Savings" value={savings > 0 ? `₹${savings.toLocaleString('en-IN')}` : '—'} />
            <InfoRow label="Monthly SIP" value={investments.sip ? `₹${Number(investments.sip).toLocaleString('en-IN')}` : '₹0'} />
            <InfoRow label="Emergency Fund" value={`${protection.emergencyMonths} months`} />
            <InfoRow label="Health Insurance" value={protection.hasHealth ? 'Active' : 'Not active'} />
            <InfoRow label="Term Insurance" value={protection.hasTerm ? 'Active' : 'Not active'} />
            <InfoRow label="PPF / NPS" value={investments.ppf ? 'Enrolled' : 'Not enrolled'} />
          </>
        ) : (
          <div>
            {/* Income */}
            <RupeeField
              label="Monthly take-home income"
              value={draftBasic.income}
              onChange={(v) => setDraftBasic((p) => ({ ...p, income: v }))}
            />

            {/* Expenses breakdown */}
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-4 mb-2">Expenses</p>
            <RupeeField
              label="Rent / Home loan EMI"
              value={draftExpenses.rent}
              onChange={(v) => setDraftExpenses((p) => ({ ...p, rent: v }))}
            />
            <RupeeField
              label="Other fixed expenses"
              hint="Utilities, subscriptions, transport, food"
              value={draftExpenses.other}
              onChange={(v) => setDraftExpenses((p) => ({ ...p, other: v }))}
            />
            <RupeeField
              label="Family obligations"
              hint="Supporting parents or dependents"
              value={draftExpenses.family}
              onChange={(v) => setDraftExpenses((p) => ({ ...p, family: v }))}
            />

            {/* Live savings preview */}
            {draftSavings !== 0 && (
              <div className="flex justify-between items-center bg-slate-700 rounded-xl px-3 py-2 mb-4">
                <span className="text-xs text-slate-400">Monthly savings</span>
                <span className={`text-xs font-bold ${draftSavings > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ₹{Math.abs(draftSavings).toLocaleString('en-IN')} {draftSavings < 0 ? '(deficit)' : ''}
                </span>
              </div>
            )}

            {/* Investments */}
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-4 mb-2">Investments</p>
            <RupeeField
              label="Monthly SIP"
              value={draftInvestments.sip}
              onChange={(v) => setDraftInvestments((p) => ({ ...p, sip: v }))}
            />
            <RupeeField
              label="Stock / MF portfolio value"
              value={draftInvestments.stocks}
              onChange={(v) => setDraftInvestments((p) => ({ ...p, stocks: v }))}
            />
            <RupeeField
              label="FD / RD balance"
              value={draftInvestments.fd}
              onChange={(v) => setDraftInvestments((p) => ({ ...p, fd: v }))}
            />

            {/* Protection */}
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-4 mb-2">Protection</p>
            <RupeeField
              label="Emergency fund savings"
              hint={draftTotal > 0 ? `≈ ${draftMonths.toFixed(1)} months of expenses` : 'Enter your liquid savings'}
              value={draftFundRupees}
              onChange={(v) => setDraftFundRupees(v)}
            />
            <Toggle
              label="🏥 Health Insurance active"
              value={draftProtection.hasHealth}
              onChange={(v) => setDraftProtection((p) => ({ ...p, hasHealth: v }))}
            />
            <Toggle
              label="🛡️ Term Life Insurance active"
              value={draftProtection.hasTerm}
              onChange={(v) => setDraftProtection((p) => ({ ...p, hasTerm: v }))}
            />
            <Toggle
              label="📊 PPF / NPS enrolled"
              value={draftInvestments.ppf}
              onChange={(v) => setDraftInvestments((p) => ({ ...p, ppf: v }))}
            />
          </div>
        )}
      </div>

      {/* Goals */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">My Goals</p>
          {!editingGoals ? (
            <button onClick={() => setEditingGoals(true)} className="text-xs text-emerald-400 font-semibold">
              Edit
            </button>
          ) : (
            <div className="flex gap-3">
              <button onClick={cancelGoals} className="text-xs text-slate-500 font-semibold">Cancel</button>
              <button onClick={saveGoals} className="text-xs text-emerald-400 font-semibold">Save</button>
            </div>
          )}
        </div>

        {!editingGoals ? (
          <>
            {goals.length > 0 ? (
              <div className="space-y-2">
                {goals.map((g) => {
                  const opt = GOAL_OPTIONS.find((o) => o.id === g);
                  const tl = state.userData.goalTimelines?.[g];
                  return (
                    <div key={g} className="flex items-center justify-between">
                      <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full px-3 py-1 text-xs font-medium">
                        {opt?.label || g}
                      </span>
                      {tl && <span className="text-xs text-slate-400">{tl}</span>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">No goals set yet.</p>
            )}
          </>
        ) : (
          <>
            <p className="text-xs text-slate-500 mb-3">Select up to 3 goals</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.id}
                  onClick={() =>
                    setDraftGoals((prev) =>
                      prev.includes(g.id)
                        ? prev.filter((x) => x !== g.id)
                        : prev.length < 3
                        ? [...prev, g.id]
                        : prev
                    )
                  }
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium text-left transition-all ${
                    draftGoals.includes(g.id)
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-700 border-slate-600 text-slate-300'
                  } ${draftGoals.length >= 3 && !draftGoals.includes(g.id) ? 'opacity-40' : ''}`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            {draftGoals.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">Set a timeline for each goal</p>
                {draftGoals.map((id) => {
                  const opt = GOAL_OPTIONS.find((o) => o.id === id);
                  return (
                    <div key={id} className="bg-slate-700 rounded-xl p-3">
                      <p className="text-xs font-semibold text-white mb-2">{opt?.label}</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {TIMELINES.map((t) => (
                          <button
                            key={t}
                            onClick={() => setDraftTimeline(id, t)}
                            className={`py-1.5 rounded-lg border text-xs font-medium transition-all ${
                              draftTimelines[id] === t
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                                : 'bg-slate-600 border-slate-500 text-slate-400'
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
          </>
        )}
      </div>

      {/* Preferences */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Preferences</p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Weekly nudges</p>
            <p className="text-xs text-slate-500">{nudgesOn ? "You'll get weekly tips to improve your score" : 'Nudges are off'}</p>
          </div>
          <button
            onClick={() => setNudgesOn((v) => !v)}
            className={`w-12 h-6 rounded-full transition-colors duration-300 relative ${nudgesOn ? 'bg-emerald-500' : 'bg-slate-600'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${nudgesOn ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
      </div>

      {/* Privacy & Reset */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 space-y-3">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Privacy & Data</p>
        <p className="text-xs text-slate-400 leading-relaxed">
          All data is stored locally in your browser. Nothing is sent to any server except for AI score analysis. We never store your financial data.
        </p>
        <button
          onClick={handleReset}
          className="w-full bg-red-950/60 border border-red-900/60 text-red-400 font-semibold py-3 rounded-xl text-sm transition-all hover:bg-red-900/60"
        >
          Reset & Restart Onboarding
        </button>
      </div>

      <p className="text-xs text-slate-700 text-center pb-4">
        AI Money Mentor v1.0 · Built for young Indians<br />
        ⚠️ Not SEBI-registered investment advice
      </p>
    </div>
  );
}
