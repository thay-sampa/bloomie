export type PlantType =
  | 'melancia'
  | 'cenoura'
  | 'tomate'
  | 'lavanda'
  | 'girassol'
  | 'morango'
  | 'abobora'
  | 'tulipa';

export type Category = 'agua' | 'exercicio' | 'alimentacao' | 'sono' | 'mente' | 'personalizado';

export interface Habit {
  id: string;
  name: string;
  category: Category;
  plant: PlantType;
  /** Quantidade necessária por dia para cumprir a meta (ex.: 8 copos). */
  goal: number;
  unit: string;
  /** Datas no formato YYYY-MM-DD (horário local). */
  createdAt: string;
  plantedAt: string;
  status: 'alive' | 'dead';
  /** Dia em que a meta não foi cumprida e a planta morreu. */
  diedOn?: string;
  /** Progresso registrado por dia: { '2026-12-02': 5 } */
  log: Record<string, number>;
  deaths: number;
  bestStreak: number;
}

export interface GardenState {
  habits: Habit[];
  /** Dias "avançados" no modo demonstração. */
  dayOffset: number;
}

export type Stage = 0 | 1 | 2 | 3;
