import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { analyzeLifeEvent } from '../services/claudeService';
import { calculateLocalScore, calculateDataConfidence } from '../utils/scoreCalculator';
import ActionCard from '../components/score/ActionCard';

function parseScoreImpact(scoreImpact) {
  if (!scoreImpact) return 0;
  const match = scoreImpact.match(/([+-]?\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

const EVENT_TYPES = [
  { id: 'salary_hike', label: '💰 Salary Hike', desc: 'Got a raise or promotion' },
  { id: 'job_switch', label: '💼 Job Switch', desc: 'Changing employer' },
  { id: 'bonus', label: '🎁 Bonus Received', desc: 'One-time payout' },
  { id: 'marriage', label: '💍 Marriage', desc: 'Getting married' },
  { id: 'new_baby', label: '👶 New Baby', desc: 'Expecting or new child' },
  { id: 'job_loss', label: '😔 Job Loss', desc: 'Laid off or resigned' },
  { id: 'other', label: '✨ Other', desc: 'Any other life change' },
];

const STEP = { SELECT: 'select', DETAILS: 'details', LOADING: 'loading', PLAN: 'plan' };

function EventDetails({ eventType, onBack, onSubmit }) {
  const [details, setDetails] = useState({});

  const fields = {
    salary_hike: [{ key: 'oldSalary', label: 'Current monthly salary (₹)', type: 'number' }, { key: 'newSalary', label: 'New monthly salary (₹)', type: 'number' }],
    job_switch: [{ key: 'newSalary', label: 'New monthly salary (₹)', type: 'number' }, { key: 'hasPF', label: 'Did previous employer have PF?', type: 'bool' }],
    bonus: [{ key: 'amount', label: 'Bonus amount (₹)', type: 'number' }],
    marriage: [{ key: 'weddingBudget', label: 'Wedding budget (₹)', type: 'number' }, { key: 'partnerIncome', label: 'Partner monthly income (₹)', type: 'number' }],
    new_baby: [{ key: 'hospitalBudget', label: 'Hospital / delivery budget (₹)', type: 'number' }],
    job_loss: [{ key: 'severance', label: 'Severance / notice pay (₹)', type: 'number' }, { key: 'monthsToFind', label: 'Months until next job (estimate)', type: 'number' }],
    other: [{ key: 'description', label: 'Briefly describe the event', type: 'text' }],
  };

  const set = (k, v) => setDetails((d) => ({ ...d, [k]: v }));
  const eventFields = fields[eventType.id] || [];

  return (
    <div>
      <button onClick={onBack} className="text-slate-500 text-sm mb-4 flex items-center gap-1">← Back</button>
      <h3 className="text-lg font-bold text-white mb-1">{eventType.label}</h3>
      <p className="text-slate-400 text-sm mb-5">Give us a few details so we can personalise your action plan.</p>

      {eventFields.map((f) => (
        <label key={f.key} className="block mb-4">
          <span className="text-sm font-semibold text-slate-300 mb-2 block">{f.label}</span>
          {f.type === 'bool' ? (
            <div className="flex gap-3">
              {['Yes', 'No'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => set(f.key, opt === 'Yes')}
                  className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-all ${
                    details[f.key] === (opt === 'Yes')
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : f.type === 'text' ? (
            <textarea
              rows={3}
              placeholder="e.g. I just received an inheritance, bought a property, moved cities..."
              value={details[f.key] || ''}
              onChange={(e) => set(f.key, e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-colors resize-none"
            />
          ) : (
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="0"
                value={details[f.key] || ''}
                onChange={(e) => set(f.key, e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 focus:border-emerald-500 rounded-xl pl-8 pr-4 py-3 text-white placeholder-slate-600 outline-none transition-colors"
              />
            </div>
          )}
        </label>
      ))}

      <button
        onClick={() => onSubmit({ type: eventType.id, ...details })}
        className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-4 rounded-2xl transition-all mt-2"
      >
        Analyse Impact ✨
      </button>
    </div>
  );
}

function ActionPlan({ plan, eventType, onDone, confidence, sources }) {
  if (!plan) return null;
  return (
    <div className="space-y-4">
      <div className="text-center py-2">
        <div className="text-3xl mb-2">{eventType.label.split(' ')[0]}</div>
        <h3 className="text-lg font-bold text-white">Your Action Plan</h3>
        <p className="text-slate-400 text-sm">3 prioritised steps for {eventType.label.replace(/^[^\s]+\s/, '')}</p>
      </div>

      {plan.reasoning && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4">
          <p className="text-sm text-slate-300 leading-relaxed">{plan.reasoning}</p>
        </div>
      )}

      {plan.scoreImpact && (
        <div className="bg-emerald-950/60 border border-emerald-900/60 rounded-2xl p-3 text-center">
          <p className="text-xs text-emerald-400 font-semibold">Potential Score Impact</p>
          <p className="text-2xl font-black text-emerald-400">{plan.scoreImpact}</p>
          <p className="text-xs text-slate-500">if you act on all 3 steps</p>
        </div>
      )}

      {plan.actions?.map((action, i) => (
        <ActionCard
          key={i}
          action={`${action.title}: ${action.detail}`}
          priority={action.priority}
          scoreImpact={action.scoreImpact}
          confidence={confidence}
          sources={sources}
        />
      ))}

      <p className="text-xs text-slate-600 text-center">⚠️ Educational only · Not SEBI-registered advice</p>

      <button
        onClick={onDone}
        className="w-full bg-slate-800 border border-slate-700 text-white font-semibold py-3 rounded-2xl transition-all"
      >
        Done
      </button>
    </div>
  );
}

export default function LifeEventsTab() {
  const { state, dispatch } = useApp();
  const { confidence, sources } = calculateDataConfidence(state.userData);
  const [step, setStep] = useState(STEP.SELECT);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [actionPlan, setActionPlan] = useState(null);

  const handleEventSelect = (event) => {
    setSelectedEvent(event);
    setStep(STEP.DETAILS);
  };

  const handleSubmitDetails = async (eventData) => {
    setStep(STEP.LOADING);
    try {
      const currentScore = state.scoreData?.overallScore ?? calculateLocalScore(state.userData).overallScore;
      const plan = await analyzeLifeEvent(eventData, state.userData, currentScore);
      setActionPlan(plan);

      // Apply score impact to state
      const delta = parseScoreImpact(plan.scoreImpact);
      if (delta !== 0) {
        const newScore = Math.max(0, Math.min(100, currentScore + delta));
        dispatch({
          type: 'SET_SCORE_DATA',
          payload: { ...(state.scoreData || calculateLocalScore(state.userData)), overallScore: newScore },
        });
      }

      dispatch({
        type: 'ADD_LIFE_EVENT',
        payload: {
          id: Date.now(),
          type: eventData.type,
          label: selectedEvent.label,
          date: new Date().toLocaleDateString('en-IN'),
          plan,
        },
      });
      setStep(STEP.PLAN);
    } catch {
      setStep(STEP.SELECT);
    }
  };

  const handleDone = () => {
    setStep(STEP.SELECT);
    setSelectedEvent(null);
    setActionPlan(null);
  };

  return (
    <div className="px-4 py-6 min-h-screen">
      {step === STEP.SELECT && (
        <>
          <h1 className="text-xl font-bold text-white mb-1">Life Events</h1>
          <p className="text-slate-400 text-sm mb-5">
            Major life changes affect your finances. Log an event to get AI-powered advice.
          </p>

          <div className="grid grid-cols-2 gap-3 mb-3">
            {EVENT_TYPES.filter((e) => e.id !== 'other').map((e) => (
              <button
                key={e.id}
                onClick={() => handleEventSelect(e)}
                className="bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-2xl p-4 text-left transition-all active:scale-95"
              >
                <div className="text-2xl mb-2">{e.label.split(' ')[0]}</div>
                <div className="text-sm font-semibold text-white leading-tight">{e.label.replace(/^[^\s]+\s/, '')}</div>
                <div className="text-xs text-slate-500 mt-0.5">{e.desc}</div>
              </button>
            ))}
          </div>

          {/* Other — centered full-width below grid */}
          <div className="flex justify-center mb-6">
            <button
              onClick={() => handleEventSelect(EVENT_TYPES.find((e) => e.id === 'other'))}
              className="bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-2xl p-4 transition-all active:scale-95 flex flex-col items-center gap-1 w-1/2"
            >
              <div className="text-2xl">✨</div>
              <div className="text-sm font-semibold text-white">Other</div>
              <div className="text-xs text-slate-500">Any other life change</div>
            </button>
          </div>

          {/* Past events */}
          {state.lifeEvents.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-300 mb-3">Past Events</p>
              <div className="space-y-2">
                {state.lifeEvents.map((ev) => (
                  <div key={ev.id} className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex items-center gap-3">
                    <span className="text-xl">{ev.label.split(' ')[0]}</span>
                    <div>
                      <div className="text-sm font-semibold text-white">{ev.label.replace(/^[^\s]+\s/, '')}</div>
                      <div className="text-xs text-slate-500">{ev.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {step === STEP.DETAILS && selectedEvent && (
        <EventDetails
          eventType={selectedEvent}
          onBack={() => setStep(STEP.SELECT)}
          onSubmit={handleSubmitDetails}
        />
      )}

      {step === STEP.LOADING && (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="relative mb-6">
            <div className="w-16 h-16 rounded-full border-4 border-slate-700" />
            <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-emerald-500 animate-spin-slow" />
            <div className="absolute inset-0 flex items-center justify-center text-2xl">✨</div>
          </div>
          <p className="text-white font-semibold">Analysing impact on your financial plan...</p>
          <p className="text-slate-500 text-sm mt-1">AI is reviewing your profile</p>
        </div>
      )}

      {step === STEP.PLAN && actionPlan && selectedEvent && (
        <ActionPlan plan={actionPlan} eventType={selectedEvent} onDone={handleDone} confidence={confidence} sources={sources} />
      )}
    </div>
  );
}
