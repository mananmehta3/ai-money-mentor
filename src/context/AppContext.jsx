import { createContext, useContext, useReducer } from 'react';

const AppContext = createContext(null);

export const SCREENS = {
  WELCOME: 'welcome',
  BASIC_INFO: 'basic_info',
  EXPENSES: 'expenses',
  INVESTMENTS: 'investments',
  PROTECTION: 'protection',
  GOALS: 'goals',
  ANALYZING: 'analyzing',
  SCORE_REVEAL: 'score_reveal',
  MAIN: 'main',
};

export const TABS = {
  HOME: 'home',
  HEALTH_SCORE: 'health_score',
  LIFE_EVENTS: 'life_events',
  PROFILE: 'profile',
};

const initialState = {
  screen: SCREENS.WELCOME,
  activeTab: TABS.HOME,
  userData: {
    basicInfo: { name: '', age: '', city: '', employment: '', income: '' },
    expenses: { rent: '', other: '', family: '' },
    investments: { sip: '', stocks: '', fd: '', ppf: false },
    protection: { emergencyMonths: 0, hasHealth: false, hasTerm: false },
    goals: [],
    goalTimelines: {},
  },
  scoreData: null,
  completedActions: [],
  lifeEvents: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.payload };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'UPDATE_USER_DATA':
      return {
        ...state,
        userData: {
          ...state.userData,
          [action.section]: { ...state.userData[action.section], ...action.payload },
        },
      };
    case 'SET_GOALS':
      return {
        ...state,
        userData: { ...state.userData, goals: action.payload.goals, goalTimelines: action.payload.timelines },
      };
    case 'SET_SCORE_DATA':
      return { ...state, scoreData: action.payload };
    case 'TOGGLE_ACTION': {
      const key = action.payload;
      const already = state.completedActions.includes(key);
      return {
        ...state,
        completedActions: already
          ? state.completedActions.filter((k) => k !== key)
          : [...state.completedActions, key],
      };
    }
    case 'ADD_LIFE_EVENT':
      return { ...state, lifeEvents: [action.payload, ...state.lifeEvents] };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
