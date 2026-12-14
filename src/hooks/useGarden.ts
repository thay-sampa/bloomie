import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { applyHabitEdit, daysGrown, evaluateHabit, PRESETS } from '../data/plants';
import { Category, GardenState, Habit, PlantType } from '../types';
import { addDays, dateKey } from '../utils/date';

const STORAGE_KEY = '@bloomie/v1';

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export interface NewHabitInput {
  name: string;
  category: Category;
  plant: PlantType;
  goal: number;
  unit: string;
}

function createHabit(input: NewHabitInput, today: string): Habit {
  return {
    id: newId(),
    ...input,
    createdAt: today,
    plantedAt: today,
    status: 'alive',
    log: {},
    deaths: 0,
    bestStreak: 0,
  };
}

function initialState(today: string): GardenState {
  const starters = PRESETS.filter((p) => ['agua', 'exercicio', 'alimentacao'].includes(p.category));
  return {
    dayOffset: 0,
    habits: starters.map((p) =>
      createHabit({ name: p.name, category: p.category, plant: p.plant, goal: p.goal, unit: p.unit }, today),
    ),
  };
}

export function useGarden() {
  const [state, setState] = useState<GardenState | null>(null);
  const [realToday, setRealToday] = useState(() => dateKey(new Date()));
  /** Plantas que morreram desde a última vez que o usuário abriu o app. */
  const [withered, setWithered] = useState<Habit[]>([]);
  const loaded = useRef(false);

  const today = state ? addDays(realToday, state.dayOffset) : realToday;

  // Carrega do armazenamento local.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => (raw ? (JSON.parse(raw) as GardenState) : initialState(dateKey(new Date()))))
      .catch(() => initialState(dateKey(new Date())))
      .then((s) => {
        loaded.current = true;
        setState(s);
      });
  }, []);

  // Salva sempre que algo muda.
  useEffect(() => {
    if (loaded.current && state) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }
  }, [state]);

  // Detecta a virada do dia (app voltando do background ou aberto à meia-noite).
  useEffect(() => {
    const refresh = () => setRealToday(dateKey(new Date()));
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    const timer = setInterval(refresh, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);

  // Mata as plantas cujas metas não foram cumpridas.
  useEffect(() => {
    if (!state) return;
    const died: Habit[] = [];
    const habits = state.habits.map((h) => {
      const next = evaluateHabit(h, today);
      if (next !== h) died.push(next);
      return next;
    });
    if (died.length) {
      setState({ ...state, habits });
      setWithered((w) => [...w, ...died]);
    }
  }, [state, today]);

  const updateHabit = useCallback((id: string, fn: (h: Habit) => Habit) => {
    setState((s) => (s ? { ...s, habits: s.habits.map((h) => (h.id === id ? fn(h) : h)) } : s));
  }, []);

  const checkIn = useCallback(
    (id: string, delta: number) =>
      updateHabit(id, (h) => {
        if (h.status === 'dead') return h;
        const current = h.log[today] ?? 0;
        const value = Math.max(0, Math.min(h.goal, current + delta));
        if (value === current) return h;
        const next = { ...h, log: { ...h.log, [today]: value } };
        return { ...next, bestStreak: Math.max(h.bestStreak, daysGrown(next, today)) };
      }),
    [today, updateHabit],
  );

  const replant = useCallback(
    (id: string) =>
      updateHabit(id, (h) => ({ ...h, status: 'alive', diedOn: undefined, plantedAt: today })),
    [today, updateHabit],
  );

  const addHabit = useCallback(
    (input: NewHabitInput) =>
      setState((s) => (s ? { ...s, habits: [...s.habits, createHabit(input, today)] } : s)),
    [today],
  );

  /**
   * Edita nome, meta, unidade e (nos personalizados) a semente.
   * Ao mudar a meta, os dias passados mantêm o status de cumprido ou não,
   * para a planta não murchar nem crescer por causa da edição.
   */
  const editHabit = useCallback(
    (id: string, changes: Pick<NewHabitInput, 'name' | 'goal' | 'unit' | 'plant'>) =>
      updateHabit(id, (h) => applyHabitEdit(h, changes, today)),
    [today, updateHabit],
  );

  const removeHabit = useCallback(
    (id: string) => setState((s) => (s ? { ...s, habits: s.habits.filter((h) => h.id !== id) } : s)),
    [],
  );

  // ----- modo demonstração -----
  const advanceDay = useCallback(
    () => setState((s) => (s ? { ...s, dayOffset: s.dayOffset + 1 } : s)),
    [],
  );

  const resetAll = useCallback(() => {
    setWithered([]);
    setState(initialState(dateKey(new Date())));
  }, []);

  const dismissWithered = useCallback(() => setWithered([]), []);

  const summary = useMemo(() => {
    const alive = state?.habits.filter((h) => h.status === 'alive') ?? [];
    const done = alive.filter((h) => (h.log[today] ?? 0) >= h.goal).length;
    return { done, total: alive.length };
  }, [state, today]);

  return {
    ready: state !== null,
    habits: state?.habits ?? [],
    dayOffset: state?.dayOffset ?? 0,
    today,
    summary,
    withered,
    checkIn,
    replant,
    addHabit,
    removeHabit,
    editHabit,
    advanceDay,
    resetAll,
    dismissWithered,
  };
}

export type Garden = ReturnType<typeof useGarden>;
