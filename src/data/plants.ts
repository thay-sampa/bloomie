import { Category, Habit, PlantType, Stage } from '../types';
import { addDays } from '../utils/date';
import * as S from './sprites';

export interface PlantInfo {
  type: PlantType;
  name: string;
  young: S.Sprite;
  adult: S.Sprite;
  adultLabel: string;
  /** Cores do saquinho de sementes: corpo, sombra e brilho. */
  packet: { X: string; x: string; Z: string };
}

export const PLANTS: Record<PlantType, PlantInfo> = {
  melancia: { type: 'melancia', name: 'Melancia', young: S.MELANCIA_YOUNG, adult: S.MELANCIA_ADULT, adultLabel: 'Madura', packet: { X: '#e07a7a', x: '#b0505a', Z: '#f2a6a0' } },
  cenoura: { type: 'cenoura', name: 'Cenoura', young: S.CENOURA_YOUNG, adult: S.CENOURA_ADULT, adultLabel: 'Pronta', packet: { X: '#f0a04b', x: '#c06a2a', Z: '#f8c27c' } },
  tomate: { type: 'tomate', name: 'Tomateiro', young: S.TOMATE_YOUNG, adult: S.TOMATE_ADULT, adultLabel: 'Com frutos', packet: { X: '#d9574f', x: '#a03a3a', Z: '#ec8a7e' } },
  lavanda: { type: 'lavanda', name: 'Lavanda', young: S.LAVANDA_YOUNG, adult: S.LAVANDA_ADULT, adultLabel: 'Florida', packet: { X: '#9b84d0', x: '#6d58a3', Z: '#c3b2ec' } },
  girassol: { type: 'girassol', name: 'Girassol', young: S.GIRASSOL_YOUNG, adult: S.GIRASSOL_ADULT, adultLabel: 'Florido', packet: { X: '#f2c94c', x: '#c4972b', Z: '#f8de86' } },
  morango: { type: 'morango', name: 'Morango', young: S.MORANGO_YOUNG, adult: S.MORANGO_ADULT, adultLabel: 'Com frutos', packet: { X: '#e98fa5', x: '#b85e78', Z: '#f5bccb' } },
  abobora: { type: 'abobora', name: 'Abóbora', young: S.ABOBORA_YOUNG, adult: S.ABOBORA_ADULT, adultLabel: 'Madura', packet: { X: '#c98a4b', x: '#8f5a2c', Z: '#e0ad74' } },
  tulipa: { type: 'tulipa', name: 'Tulipa', young: S.TULIPA_YOUNG, adult: S.TULIPA_ADULT, adultLabel: 'Florida', packet: { X: '#5aa0b4', x: '#2f7487', Z: '#8cc6d4' } },
};

export interface Preset {
  category: Category;
  label: string;
  name: string;
  goal: number;
  unit: string;
  plant: PlantType;
  why: string;
}

/** Cada tipo de hábito nasce como uma planta diferente. */
export const PRESETS: Preset[] = [
  { category: 'agua', label: 'Água', name: 'Beber água', goal: 8, unit: 'copos', plant: 'melancia', why: 'A melancia é 92% água!' },
  { category: 'exercicio', label: 'Exercício', name: 'Exercício físico', goal: 1, unit: 'treino', plant: 'cenoura', why: 'Cenoura dá energia para se mexer.' },
  { category: 'alimentacao', label: 'Alimentação', name: 'Frutas e verduras', goal: 3, unit: 'porções', plant: 'tomate', why: 'Comida de verdade, direto da horta.' },
  { category: 'sono', label: 'Sono', name: 'Dormir 8 horas', goal: 1, unit: 'noite', plant: 'lavanda', why: 'Lavanda acalma e ajuda a dormir.' },
  { category: 'mente', label: 'Mente', name: 'Meditar', goal: 1, unit: 'sessão', plant: 'girassol', why: 'O girassol sempre busca a luz.' },
  { category: 'personalizado', label: 'Criar', name: '', goal: 1, unit: 'vez', plant: 'morango', why: 'Escolha uma semente especial.' },
];

/** Sementes disponíveis para hábitos personalizados. */
export const CUSTOM_PLANTS: PlantType[] = ['morango', 'abobora', 'tulipa'];

// ---------- regras de crescimento ----------

/** Dias de meta cumprida necessários para cada estágio. */
export const STAGE_DAYS = [0, 1, 3, 6];
export const ADULT_STAGE: Stage = 3;
const STAGE_NAMES = ['Semente', 'Broto', 'Muda'];

export const isDone = (h: Habit, day: string) => (h.log[day] ?? 0) >= h.goal;

/** Dias em que a meta foi cumprida desde que a planta atual foi plantada. */
export function daysGrown(h: Habit, today: string): number {
  let count = 0;
  for (let d = h.plantedAt; d <= today; d = addDays(d, 1)) {
    if (isDone(h, d)) count++;
  }
  return count;
}

export function stageFor(days: number): Stage {
  let stage = 0;
  STAGE_DAYS.forEach((min, i) => {
    if (days >= min) stage = i;
  });
  return stage as Stage;
}

export function stageName(h: Habit, stage: Stage): string {
  if (h.status === 'dead') return 'Murchou';
  return stage === ADULT_STAGE ? PLANTS[h.plant].adultLabel : STAGE_NAMES[stage];
}

export function spriteFor(h: Habit, stage: Stage): S.Sprite {
  if (h.status === 'dead') return S.DEAD;
  const info = PLANTS[h.plant];
  return [S.SEED, S.SPROUT, info.young, info.adult][stage];
}

/** Dias restantes até o próximo estágio (null quando já é adulta). */
export function daysToNextStage(days: number): number | null {
  const next = STAGE_DAYS.find((min) => min > days);
  return next === undefined ? null : next - days;
}

/**
 * Verifica se a planta deve morrer: todos os dias entre o dia seguinte ao
 * plantio e ontem precisam ter a meta cumprida. O dia do plantio é perdoado
 * (você pode plantar à noite sem perder a planta) e hoje ainda está em aberto.
 */
export function evaluateHabit(h: Habit, today: string): Habit {
  if (h.status === 'dead') return h;
  for (let d = addDays(h.plantedAt, 1); d < today; d = addDays(d, 1)) {
    if (!isDone(h, d)) {
      return { ...h, status: 'dead', diedOn: d, deaths: h.deaths + 1 };
    }
  }
  return h;
}

/**
 * Aplica a edição de um hábito. Ao mudar a meta, cada dia passado mantém o
 * status de cumprido (ou não), para a planta não murchar nem crescer por causa
 * da edição. O dia de hoje só é limitado à nova meta.
 */
export function applyHabitEdit(
  h: Habit,
  changes: Pick<Habit, 'name' | 'goal' | 'unit' | 'plant'>,
  today: string,
): Habit {
  let log = h.log;
  if (changes.goal !== h.goal) {
    log = {};
    for (const [day, value] of Object.entries(h.log)) {
      const wasDone = value >= h.goal;
      if (day < today) log[day] = wasDone ? changes.goal : Math.min(value, changes.goal - 1);
      else log[day] = Math.min(value, changes.goal);
    }
  }
  return { ...h, ...changes, log };
}
