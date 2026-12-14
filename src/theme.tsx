import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, startTransition, useContext, useEffect, useMemo, useState } from 'react';
import { ImageStyle, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { mix } from './utils/rasterize';

/**
 * Jersey 10 nos textos: pixelada, mas com números e letras bem legíveis.
 * Pixelify Sans só no logo.
 */
export const FONT = {
  regular: 'Jersey10_400Regular',
  medium: 'Jersey10_400Regular',
  bold: 'Jersey10_400Regular',
  logo: 'PixelifySans_700Bold',
};

/** A Jersey 10 é desenhada menor que a Pixelify: compensa o tamanho. */
export const FONT_SCALE = 1.25;

// ================= paletas =================

export interface SceneTheme {
  grass: string;
  grassLight: string;
  grassDark: string;
  path: string;
  pathDark: string;
  soil: string;
  soilDark: string;
  fence: string;
  /** Copa das árvores (H/G/g) e cor dos frutos/flores da árvore (R). */
  tree: Record<string, string>;
  flowers: string[];
}

export interface Palette {
  id: string;
  name: string;
  description: string;
  mode: 'light' | 'dark';
  /** Contornos e sombras. */
  outline: string;
  text: string;
  /** Títulos e destaques de texto. */
  heading: string;
  /** Fundo dos modais. */
  surface: string;
  /** Fundo do painel de check-in, faixa do cabeçalho e linhas de caderno. */
  panel: string;
  panelHeader: string;
  panelLine: string;
  /** Fundo dos cartões. */
  card: string;
  /** Cor principal (botões de confirmação, metas cumpridas). */
  primary: string;
  /** Destaque (alertas, plantas murchas). */
  accent: string;
  /** Ações de água (regar). */
  secondary: string;
  /** Texto sobre botões coloridos. */
  onColor: string;
  /** Cor opcional dos ícones do canto superior direito (padrão: cor dos títulos). */
  headerIcon?: string;
  scene: SceneTheme;
}

/** Tamanho de 1 pixel de arte na tela: tudo (cenário, sprites, ícones, bordas) usa esta escala. */
export const PX = 3;
/** Arredonda para a grade de pixels de arte. */
export const snap = (v: number) => Math.round(v / PX) * PX;

export const PALETTES: Palette[] = [
  {
    id: 'bosque', name: 'Bosque', description: 'A paleta original do Bloomie', mode: 'light',
    outline: '#0A3323', text: '#0A3323', heading: '#105666',
    surface: '#F7F4D5', panel: '#F7F4D5', panelHeader: '#ebe5bd', panelLine: '#eee8c8', card: '#FFFDF2',
    primary: '#839958', accent: '#D3968C', secondary: '#105666', onColor: '#FFFDF2',
    headerIcon: '#58a83a', // mesmo verde do logo
    scene: {
      grass: '#74b043', grassLight: '#8cc455', grassDark: '#5e9637', path: '#d9a466', pathDark: '#b07a45',
      soil: '#9a5b3c', soilDark: '#764229', fence: '#8f532d',
      tree: { H: '#9fd45a', G: '#5fa33a', g: '#3d7a2c', R: '#e0574f' },
      flowers: ['#ffffff', '#f6d36b', '#eab0b0', '#c3b2ec'],
    },
  },
  {
    id: 'cerejeira', name: 'Cerejeira', description: 'Rosa, com cerejeiras em flor', mode: 'light',
    outline: '#4a2132', text: '#4a2132', heading: '#a8456a',
    surface: '#fcefee', panel: '#fdf2f1', panelHeader: '#f8dfe2', panelLine: '#f6e4e4', card: '#fffafa',
    primary: '#cf7590', accent: '#eeb07a', secondary: '#7b4f9e', onColor: '#fffafa',
    scene: {
      grass: '#80a35a', grassLight: '#93b56a', grassDark: '#6c8d4a', path: '#d2a37c', pathDark: '#ad7f5c',
      soil: '#704238', soilDark: '#58322a', fence: '#a06a54',
      tree: { H: '#fbd6e0', G: '#eba3b8', g: '#c46f8c', R: '#ffffff' },
      flowers: ['#ffffff', '#f7b6c8', '#f093ad', '#ffe1a8'],
    },
  },
  {
    id: 'oceano', name: 'Oceano', description: 'Azul calmo com um toque de coral', mode: 'light',
    outline: '#10283a', text: '#10283a', heading: '#1d5f86',
    surface: '#eaf4f4', panel: '#ecf6f6', panelHeader: '#d6e9ec', panelLine: '#dcecee', card: '#fbffff',
    primary: '#3a87ad', accent: '#ef9a6a', secondary: '#1d4e6b', onColor: '#fbffff',
    scene: {
      grass: '#6a9a68', grassLight: '#7cae78', grassDark: '#578456', path: '#dcc58f', pathDark: '#b59e6a',
      soil: '#6a4434', soilDark: '#523225', fence: '#8c6a4c',
      tree: { H: '#a3d4a4', G: '#5f9d78', g: '#3e7158', R: '#f2a65a' },
      flowers: ['#ffffff', '#7cc6d6', '#9fb8f0', '#f2a65a'],
    },
  },
  {
    id: 'lavanda', name: 'Lavanda', description: 'Lilás suave para relaxar', mode: 'light',
    outline: '#2b2140', text: '#2b2140', heading: '#5b45a0',
    surface: '#f3eefa', panel: '#f5f0fb', panelHeader: '#e6ddf5', panelLine: '#ebe4f6', card: '#fdfbff',
    primary: '#8a74c6', accent: '#e59fb3', secondary: '#4b3f80', onColor: '#fdfbff',
    scene: {
      grass: '#7c9a5c', grassLight: '#8fad6b', grassDark: '#68844c', path: '#c9a587', pathDark: '#a3806a',
      soil: '#694036', soilDark: '#512f27', fence: '#8a6656',
      tree: { H: '#ddd0f5', G: '#ad95dd', g: '#7d64b3', R: '#ffffff' },
      flowers: ['#ffffff', '#c3b2ec', '#9b84d0', '#eab0b0'],
    },
  },
  {
    id: 'girassol', name: 'Girassol', description: 'Quente, com árvores de outono', mode: 'light',
    outline: '#3d2914', text: '#3d2914', heading: '#a0561c',
    surface: '#fdf4dc', panel: '#fdf5df', panelHeader: '#f6e3b5', panelLine: '#f5e8c6', card: '#fffcf2',
    primary: '#c98f2e', accent: '#d9725a', secondary: '#5b7a36', onColor: '#fffcf2',
    scene: {
      grass: '#93a046', grassLight: '#a7b252', grassDark: '#7c8a3a', path: '#c99a5c', pathDark: '#a3763f',
      soil: '#73422b', soilDark: '#5a3220', fence: '#93603a',
      tree: { H: '#f5c86a', G: '#df8f3a', g: '#ad5e28', R: '#c0392b' },
      flowers: ['#f6d36b', '#f0a04b', '#ffffff', '#e0573f'],
    },
  },
  {
    id: 'noturno', name: 'Noturno', description: 'Escura e aconchegante', mode: 'dark',
    outline: '#060b0d', text: '#f4efdc', heading: '#f4d27a',
    surface: '#1a272c', panel: '#1a272c', panelHeader: '#223439', panelLine: '#203137', card: '#2c444b',
    primary: '#8fbf74', accent: '#eba79c', secondary: '#55a9bf', onColor: '#0f1a1c',
    scene: {
      // Tons de luar: escuros o bastante para a noite, claros o bastante para enxergar.
      grass: '#4f8058', grassLight: '#61946a', grassDark: '#3f6b49', path: '#9a8263', pathDark: '#73604a',
      soil: '#6a4334', soilDark: '#4d2d22', fence: '#86644a',
      tree: { H: '#86b876', G: '#5a8a52', g: '#3c623a', R: '#f4d27a' },
      flowers: ['#eef3e0', '#a9c8e6', '#cdbdf2', '#f4d27a'],
    },
  },
];

export function buildColors(p: Palette) {
  const dark = p.mode === 'dark';
  return {
    ...p,
    textSoft: mix(p.text, p.surface, dark ? 0.32 : 0.3),
    primaryDark: mix(p.primary, p.outline, 0.35),
    primaryLight: mix(p.primary, p.card, 0.55),
    accentDark: mix(p.accent, p.outline, 0.35),
    accentLight: mix(p.accent, p.card, 0.6),
    secondaryDark: mix(p.secondary, p.outline, 0.4),
    // No escuro, divisórias e áreas secundárias ficam mais CLARAS que o fundo.
    surfaceDark: dark ? mix(p.surface, '#ffffff', 0.07) : mix(p.surface, p.outline, 0.06),
    surfaceShade: dark ? mix(p.surface, '#ffffff', 0.18) : mix(p.surface, p.outline, 0.16),
    shadow: mix(p.outline, p.surface, dark ? 0.2 : 0.55),
    track: dark ? mix(p.surface, '#ffffff', 0.16) : mix(p.surface, p.outline, 0.1),
    water: '#7cc6d6',
    backdrop: dark ? 'rgba(0,0,0,0.6)' : 'rgba(10,30,25,0.45)',
  };
}

export type Colors = ReturnType<typeof buildColors>;

/** Cores fixas do cenário (não mudam com o tema). */
export const SCENE = {
  outline: '#0A3323',
  beige: '#F7F4D5',
  beigeShade: '#d6cf9f',
  wood: '#8a5a44',
  woodDark: '#5e3c2e',
  woodLight: '#b07c5c',
  soil: '#6b4535',
  soilDark: '#4a2e23',
  water: '#7cc6d6',
  waterDeep: '#2b7a8c',
  moss: '#839958',
};

// ================= contexto =================

const STORAGE_KEY = '@bloomie/theme';
const DEFAULT = buildColors(PALETTES[0]);

const ThemeContext = createContext<{ colors: Colors; setTheme: (id: string) => void }>({
  colors: DEFAULT,
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState(PALETTES[0].id);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => saved && PALETTES.some((p) => p.id === saved) && setId(saved))
      .catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      colors: buildColors(PALETTES.find((p) => p.id === id) ?? PALETTES[0]),
      setTheme: (next: string) => {
        // Transição: o toque responde na hora e o app é recolorido logo em seguida,
        // sem travar a tela enquanto tudo é redesenhado.
        startTransition(() => setId(next));
        AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
      },
    }),
    [id],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

// ================= noite (luar) =================

const moonCache = new Map<string, string>();

/**
 * Cor sob o luar: tira parte da saturação, esfria (menos vermelho, mais azul)
 * e escurece um pouco. `k` = intensidade (0 = dia, 1 = noite cheia).
 */
export function moonlit(hex: string, k = 1): string {
  if (k <= 0 || hex[0] !== '#' || hex.length !== 7) return hex;
  const key = hex + k;
  const hit = moonCache.get(key);
  if (hit) return hit;
  const n = parseInt(hex.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const lum = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
  const MULT = [0.58, 0.7, 0.86];
  const LIFT = [8, 12, 24];
  const night = rgb.map((c, i) => Math.min(255, (c + (lum - c) * 0.35) * MULT[i] + LIFT[i]));
  const out = '#' + rgb.map((c, i) => Math.round(c + (night[i] - c) * k).toString(16).padStart(2, '0')).join('');
  moonCache.set(key, out);
  return out;
}

const NightContext = createContext(0);
/** Intensidade do luar no trecho atual da árvore (0 = sem luar). */
export const useNight = () => useContext(NightContext);

/**
 * Pinta tudo o que estiver dentro sob o luar: as cores do cenário do tema e
 * as sprites (PixelSprite) são convertidas com `moonlit`.
 */
export function NightProvider({ strength, children }: { strength: number; children: ReactNode }) {
  const parent = useContext(ThemeContext);
  const value = useMemo(() => {
    if (strength <= 0) return parent;
    const s = parent.colors.scene;
    const m = (c: string) => moonlit(c, strength);
    const mapRecord = (r: Record<string, string>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, m(v)]));
    const scene: SceneTheme = {
      grass: m(s.grass), grassLight: m(s.grassLight), grassDark: m(s.grassDark),
      path: m(s.path), pathDark: m(s.pathDark), soil: m(s.soil), soilDark: m(s.soilDark), fence: m(s.fence),
      tree: mapRecord(s.tree), flowers: s.flowers.map(m),
    };
    return { ...parent, colors: { ...parent.colors, scene } };
  }, [parent, strength]);
  return (
    <NightContext.Provider value={strength}>
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    </NightContext.Provider>
  );
}

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/** Cria estilos que dependem do tema, com cache por paleta. */
export function makeStyles<T extends NamedStyles<T>>(fn: (c: Colors) => T | NamedStyles<T>) {
  const cache = new Map<string, T>();
  return (): T => {
    const { colors } = useTheme();
    let styles = cache.get(colors.id);
    if (!styles) {
      styles = StyleSheet.create(fn(colors) as T);
      cache.set(colors.id, styles);
    }
    return styles;
  };
}
