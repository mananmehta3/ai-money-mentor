import { useApp, SCREENS } from '../../context/AppContext';

const FEATURES = [
  { icon: '📊', title: 'Money Health Score', desc: 'Get a 0–100 score across 6 dimensions of your financial life.' },
  { icon: '🤖', title: 'AI-Powered Advice', desc: 'Our AI analyzes your data and gives personalized action steps.' },
  { icon: '⚡', title: 'Life Event Advisor', desc: 'Salary hike? Marriage? Get instant financial guidance for any life moment.' },
];

export default function WelcomeScreen() {
  const { dispatch } = useApp();

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-8">
        {/* Logo mark */}
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-3xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <span className="text-4xl">💚</span>
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center">
            <span className="text-xs">✨</span>
          </div>
        </div>

        <h1 className="text-3xl font-black text-white text-center leading-tight mb-3">
          AI Money<br />
          <span className="text-emerald-400">Mentor</span>
        </h1>

        <p className="text-slate-400 text-center text-base leading-relaxed max-w-xs mb-2">
          Know your <span className="text-white font-semibold">Money Health Score</span> in 5 minutes. Built for young Indians.
        </p>

        {/* Features */}
        <div className="w-full space-y-3 mt-4 mb-8">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex items-start gap-3 bg-slate-800/50 rounded-2xl p-3 border border-slate-700/50">
              <div className="w-9 h-9 rounded-xl bg-slate-700 flex items-center justify-center shrink-0 text-lg">
                {f.icon}
              </div>
              <div>
                <div className="text-sm font-semibold text-white">{f.title}</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => dispatch({ type: 'SET_SCREEN', payload: SCREENS.BASIC_INFO })}
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white font-bold text-lg py-4 rounded-2xl transition-all shadow-lg shadow-emerald-500/30"
        >
          Get Started →
        </button>

        <p className="text-xs text-slate-600 mt-4 text-center">
          Takes ~5 mins · No bank account needed · 100% private
        </p>

        {/* SEBI disclaimer */}
        <p className="text-xs text-slate-700 mt-3 text-center leading-relaxed px-4">
          ⚠️ For educational purposes only. Not SEBI-registered investment advice.
        </p>
      </div>
    </div>
  );
}
