import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { buildShoppingList, generatePlan, swapSlot, type PlanInput, type ShoppingAisle } from '../lib/planner';
import { recipes } from '../lib/recipes';
import type { Freshness, PantryItem, PlanSlot, Preferences } from '../lib/types';

const STORAGE_KEY = 'use-it-up:v1';

export const DEFAULT_STAPLES = ['salt', 'pepper', 'oil', 'cumin'];

export interface AppState {
  items: PantryItem[];
  nextId: number;
  prefs: Preferences;
  staples: string[];
  plan: PlanSlot[] | null;
  /** Fingerprint of the inputs the plan was made from; a mismatch means it's stale. */
  planKey: string | null;
  /** Shopping-list line keys the user has ticked off. */
  checked: string[];
}

const initialState: AppState = {
  items: [
    { id: 1, name: 'Spinach', amount: '1 bag', spoils: 'today' },
    { id: 2, name: 'Chicken thighs', amount: '500 g', spoils: 'today' },
    { id: 3, name: 'Cilantro', amount: '½ bunch', spoils: 'soon' },
    { id: 4, name: 'Greek yogurt', amount: '½ tub', spoils: 'soon' },
    { id: 5, name: 'Bell peppers', amount: '2', spoils: 'week' },
  ],
  nextId: 6,
  prefs: { dinners: 4, maxMinutes: 40, exclude: ['pork'], cuisines: [] },
  staples: DEFAULT_STAPLES,
  plan: null,
  planKey: null,
  checked: [],
};

type Action =
  | { type: 'addItem'; name: string; amount: string }
  | { type: 'removeItem'; id: number }
  | { type: 'clearItems' }
  | { type: 'setSpoils'; id: number; spoils: Freshness }
  | { type: 'setPrefs'; prefs: Preferences }
  | { type: 'setStaples'; staples: string[] }
  | { type: 'makePlan' }
  | { type: 'swap'; index: number }
  | { type: 'toggleChecked'; key: string }
  | { type: 'reset' };

function inputOf(s: AppState): PlanInput {
  return { items: s.items, prefs: s.prefs, staples: s.staples, catalog: recipes };
}

/** Inputs that should trigger a fresh plan: going-off items, preferences and what's at home. */
export function planKeyOf(s: Pick<AppState, 'items' | 'prefs' | 'staples'>): string {
  return JSON.stringify([s.items.map((i) => [i.name, i.spoils]), s.prefs, [...s.staples].sort()]);
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'addItem':
      return {
        ...state,
        items: [...state.items, { id: state.nextId, name: action.name, amount: action.amount, spoils: 'week' }],
        nextId: state.nextId + 1,
      };
    case 'removeItem':
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    case 'clearItems':
      return { ...state, items: [] };
    case 'setSpoils':
      return {
        ...state,
        items: state.items.map((i) => (i.id === action.id ? { ...i, spoils: action.spoils } : i)),
      };
    case 'setPrefs':
      return { ...state, prefs: action.prefs };
    case 'setStaples':
      return { ...state, staples: action.staples };
    case 'makePlan':
      // Ticks are kept: if the new plan still needs a ticked item, it's still bought.
      return { ...state, plan: generatePlan(inputOf(state)), planKey: planKeyOf(state) };
    case 'swap':
      if (!state.plan) return state;
      return { ...state, plan: swapSlot(state.plan, action.index, inputOf(state)) };
    case 'toggleChecked':
      return {
        ...state,
        checked: state.checked.includes(action.key)
          ? state.checked.filter((k) => k !== action.key)
          : [...state.checked, action.key],
      };
    case 'reset':
      return initialState;
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<AppState>;
    // Merge prefs field by field so settings added in later versions get their defaults.
    return { ...initialState, ...saved, prefs: { ...initialState.prefs, ...saved.prefs } };
  } catch {
    return initialState;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: (a: Action) => void;
  /** The current plan, regenerated automatically if items or preferences changed. */
  plan: PlanSlot[];
  shopping: ShoppingAisle[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable (private mode): the app still works for this visit.
    }
  }, [state]);

  const stale = state.plan === null || state.planKey !== planKeyOf(state);
  useEffect(() => {
    if (stale && state.items.length > 0) dispatch({ type: 'makePlan' });
  }, [stale, state.items.length]);

  const value = useMemo<AppContextValue>(() => {
    const plan = state.items.length > 0 && state.plan ? state.plan : [];
    return { state, dispatch, plan, shopping: buildShoppingList(plan, inputOf(state)) };
  }, [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used inside <AppStateProvider>');
  return ctx;
}
