import { useApp, TABS } from '../../context/AppContext';

const TABS_CONFIG = [
  { id: TABS.HOME, label: 'Home', icon: '🏠' },
  { id: TABS.HEALTH_SCORE, label: 'Score', icon: '❤️' },
  { id: TABS.LIFE_EVENTS, label: 'Events', icon: '⚡' },
  { id: TABS.PROFILE, label: 'Profile', icon: '👤' },
];

export default function BottomNav() {
  const { state, dispatch } = useApp();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] bg-slate-900/95 backdrop-blur border-t border-slate-800 z-50">
      <div className="flex items-center justify-around py-2 px-2">
        {TABS_CONFIG.map((tab) => {
          const active = state.activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id })}
              className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all ${
                active ? 'bg-emerald-500/10' : ''
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span
                className={`text-xs font-medium ${
                  active ? 'text-emerald-400' : 'text-slate-500'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
      {/* iOS home bar padding */}
      <div className="h-safe-area-inset-bottom" />
    </nav>
  );
}
