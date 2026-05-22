import { useApp, SCREENS, TABS } from './context/AppContext';
import WelcomeScreen from './components/onboarding/WelcomeScreen';
import StepBasicInfo from './components/onboarding/StepBasicInfo';
import StepExpenses from './components/onboarding/StepExpenses';
import StepInvestments from './components/onboarding/StepInvestments';
import StepProtection from './components/onboarding/StepProtection';
import StepGoals from './components/onboarding/StepGoals';
import ScoreReveal from './components/score/ScoreReveal';
import LoadingState from './components/shared/LoadingState';
import BottomNav from './components/layout/BottomNav';
import HomeTab from './pages/HomeTab';
import HealthScoreTab from './pages/HealthScoreTab';
import LifeEventsTab from './pages/LifeEventsTab';
import ProfileTab from './pages/ProfileTab';

const SCREEN_COMPONENTS = {
  [SCREENS.WELCOME]: WelcomeScreen,
  [SCREENS.BASIC_INFO]: StepBasicInfo,
  [SCREENS.EXPENSES]: StepExpenses,
  [SCREENS.INVESTMENTS]: StepInvestments,
  [SCREENS.PROTECTION]: StepProtection,
  [SCREENS.GOALS]: StepGoals,
  [SCREENS.ANALYZING]: () => (
    <LoadingState
      message="Analyzing your financial health..."
      subMessage="Our AI is reviewing your 6 financial dimensions"
    />
  ),
  [SCREENS.SCORE_REVEAL]: ScoreReveal,
};

export default function App() {
  const { state } = useApp();

  if (state.screen === SCREENS.MAIN) {
    return (
      <div className="app-shell bg-slate-900 flex flex-col">
        <main className="flex-1 overflow-y-auto no-scrollbar pb-20">
          {state.activeTab === TABS.HOME && <HomeTab />}
          {state.activeTab === TABS.HEALTH_SCORE && <HealthScoreTab />}
          {state.activeTab === TABS.LIFE_EVENTS && <LifeEventsTab />}
          {state.activeTab === TABS.PROFILE && <ProfileTab />}
        </main>
        <BottomNav />
      </div>
    );
  }

  const ScreenComponent = SCREEN_COMPONENTS[state.screen] || WelcomeScreen;
  return (
    <div className="app-shell bg-slate-900">
      <ScreenComponent />
    </div>
  );
}
