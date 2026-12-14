import { PALETTE, Sprite } from '../data/sprites';

export type Pixels = (string | null)[][];
export type ColorOverrides = Record<string, string>;

const OUTLINE_BASE = [10, 51, 35]; // #0A3323 (dark green da paleta)

function hexToRgb(hex: string): number[] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const toHex = (rgb: number[]) => '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');

/** Mistura duas cores (t = 0 → a, t = 1 → b). */
export function mix(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return toHex(ca.map((c, i) => c + (cb[i] - c) * t));
}

/** Escurece uma cor misturando com o verde escuro da paleta. */
export function darken(hex: string, amount = 0.62): string {
  return mix(hex, toHex(OUTLINE_BASE), amount);
}

const cache = new Map<Sprite, Map<string, Pixels>>();

/**
 * Converte a sprite em matriz de cores, adicionando 1px de margem e um
 * contorno "seletivo": cada pixel vazio vizinho (em cruz) de um pixel
 * preenchido recebe a cor desse vizinho escurecida.
 */
export function rasterize(sprite: Sprite, outline = true, colors?: ColorOverrides): Pixels {
  const key = `${outline}|${colors ? JSON.stringify(colors) : ''}`;
  const bySprite = cache.get(sprite) ?? new Map<string, Pixels>();
  const hit = bySprite.get(key);
  if (hit) return hit;

  const pad = outline ? 1 : 0;
  const w = Math.max(...sprite.map((r) => r.length)) + pad * 2;
  const h = sprite.length + pad * 2;
  const base: Pixels = Array.from({ length: h }, () => Array<string | null>(w).fill(null));
  // ',' = transparente e sem contorno (miolo fechado de letras, por exemplo).
  const noOutline = Array.from({ length: h }, () => Array<boolean>(w).fill(false));
  sprite.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === ',') noOutline[y + pad][x + pad] = true;
      else if (ch !== '.') base[y + pad][x + pad] = colors?.[ch] ?? PALETTE[ch] ?? null;
    }),
  );

  let out = base;
  if (outline) {
    // Ordem de preferência: pixel acima, lados, abaixo.
    const neighbors = [
      [0, -1],
      [-1, 0],
      [1, 0],
      [0, 1],
    ];
    out = base.map((r) => [...r]);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (base[y][x] || noOutline[y][x]) continue;
        for (const [dx, dy] of neighbors) {
          const c = base[y + dy]?.[x + dx];
          if (c) {
            out[y][x] = darken(c);
            break;
          }
        }
      }
    }
  }
  bySprite.set(key, out);
  cache.set(sprite, bySprite);
  return out;
}
