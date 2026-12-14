import { ICON_APPLE, ICON_DUMBBELL, ICON_LOTUS, ICON_MOON, ICON_SPARKLE, ICON_WATER, Sprite } from '../data/sprites';
import { PX } from '../theme';
import { Category } from '../types';
import { PixelSprite } from './pixel';

const ICONS: Record<Category, { sprite: Sprite; colors?: Record<string, string>; outline?: boolean }> = {
  // a gota já traz o próprio contorno, para manter o formato exato
  agua: { sprite: ICON_WATER, outline: false, colors: { d: '#1b6f7f', M: '#3db7d4', W: '#e6fbff' } },
  // haltere cinza simples
  exercicio: { sprite: ICON_DUMBBELL, colors: { H: '#d3dbe0', S: '#8f9ca5', s: '#5f6b73' } },
  alimentacao: { sprite: ICON_APPLE },
  sono: { sprite: ICON_MOON },
  mente: { sprite: ICON_LOTUS },
  personalizado: { sprite: ICON_SPARKLE },
};

/** Ícone em pixel art do tipo de hábito (substitui os emojis). */
export function CategoryIcon({ category, scale = PX }: { category: Category; scale?: number }) {
  const icon = ICONS[category];
  return <PixelSprite sprite={icon.sprite} scale={scale} colors={icon.colors} outline={icon.outline ?? true} />;
}
