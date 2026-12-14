import { memo, ReactNode, useEffect, useMemo } from 'react';
import { Platform, Pressable, ScrollView, ScrollViewProps, StyleProp, Text, TextProps, View, ViewStyle } from 'react-native';
import { Sprite } from '../data/sprites';
import { Colors, FONT, FONT_SCALE, moonlit, PX, SCENE, useNight, useTheme } from '../theme';
import { ColorOverrides, mix, rasterize } from '../utils/rasterize';

// ---------- Texto ----------

interface PixelTextProps extends TextProps {
  size?: number;
  color?: string;
  weight?: keyof typeof FONT;
  center?: boolean;
  soft?: boolean;
  /** Usa a cor de títulos do tema. */
  heading?: boolean;
}

export function PixelText({ size = 14, color, weight = 'regular', center, soft, heading, style, ...rest }: PixelTextProps) {
  const { colors } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: FONT[weight],
          fontSize: weight === 'logo' ? size : Math.round(size * FONT_SCALE),
          lineHeight: Math.round(size * (weight === 'logo' ? 1.2 : FONT_SCALE * 1.12)),
          letterSpacing: weight === 'bold' ? 0.3 : 0,
          color: color ?? (heading ? colors.heading : soft ? colors.textSoft : colors.text),
          textAlign: center ? 'center' : undefined,
        },
        style,
      ]}
    />
  );
}

// ---------- Sprite ----------

interface PixelSpriteProps {
  sprite: Sprite;
  scale: number;
  outline?: boolean;
  /** Troca cores da paleta para esta sprite, ex.: { X: '#ff0000' }. */
  colors?: ColorOverrides;
  style?: StyleProp<ViewStyle>;
  /** Emite luz própria: não é escurecida pelo luar (lampião, vaga-lumes). */
  lit?: boolean;
}

type Rect = { x: number; y: number; w: number; h: number; color: string };
const rectCache = new WeakMap<object, { w: number; h: number; rects: Rect[] }>();

/**
 * Converte a matriz de pixels em poucos retângulos: junta pixels vizinhos da
 * mesma cor na linha e empilha faixas iguais das linhas seguintes. Pixels
 * transparentes não geram nada.
 */
function spriteRects(pixels: (string | null)[][]) {
  const hit = rectCache.get(pixels);
  if (hit) return hit;
  const rects: Rect[] = [];
  let open = new Map<string, Rect>();
  pixels.forEach((row, y) => {
    const next = new Map<string, Rect>();
    let x = 0;
    while (x < row.length) {
      const color = row[x];
      let len = 1;
      while (x + len < row.length && row[x + len] === color) len++;
      if (color) {
        const key = x + ',' + len + ',' + color;
        const prev = open.get(key);
        if (prev) {
          prev.h++;
          next.set(key, prev);
        } else {
          const r = { x, y, w: len, h: 1, color };
          rects.push(r);
          next.set(key, r);
        }
      }
      x += len;
    }
    open = next;
  });
  const result = { w: pixels[0]?.length ?? 0, h: pixels.length, rects };
  rectCache.set(pixels, result);
  return result;
}

/** Renderiza a sprite como poucos retângulos (só os pixels coloridos). */
function PixelSpriteImpl({ sprite, scale, outline = true, colors, style, lit }: PixelSpriteProps) {
  const colorKey = colors ? JSON.stringify(colors) : '';
  const moon = useNight();
  const night = lit ? 0 : moon;
  const shape = useMemo(
    () => {
      const base = spriteRects(rasterize(sprite, outline, colors));
      if (!night) return base;
      return { ...base, rects: base.rects.map((r) => ({ ...r, color: moonlit(r.color, night) })) };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sprite, outline, colorKey, night],
  );

  return (
    <View style={[{ width: shape.w * scale, height: shape.h * scale }, style]} pointerEvents="none">
      {shape.rects.map((r, i) => (
        <View
          key={i}
          style={{ position: 'absolute', left: r.x * scale, top: r.y * scale, width: r.w * scale, height: r.h * scale, backgroundColor: r.color }}
        />
      ))}
    </View>
  );
}

/**
 * Memorizada: uma sprite com os mesmos dados não é redesenhada quando a tela
 * muda (cada sprite são dezenas de retângulos).
 */
export const PixelSprite = memo(
  PixelSpriteImpl,
  (a, b) =>
    a.sprite === b.sprite &&
    a.scale === b.scale &&
    a.outline === b.outline &&
    a.lit === b.lit &&
    JSON.stringify(a.colors) === JSON.stringify(b.colors) &&
    JSON.stringify(a.style) === JSON.stringify(b.style),
);

// ---------- Moldura com cantos arredondados em pixel ----------

/** Três retângulos sobrepostos formam um canto "arredondado" em degraus. */
function Stepped({ color, inset = 0, dy = 0, u }: { color: string; inset?: number; dy?: number; u: number }) {
  const base = { position: 'absolute' as const, backgroundColor: color };
  return (
    <>
      <View style={[base, { left: inset + u * 2, right: inset + u * 2, top: inset + dy, bottom: inset - dy }]} />
      <View style={[base, { left: inset + u, right: inset + u, top: inset + u + dy, bottom: inset + u - dy }]} />
      <View style={[base, { left: inset, right: inset, top: inset + u * 2 + dy, bottom: inset + u * 2 - dy }]} />
    </>
  );
}

interface FrameProps {
  children?: ReactNode;
  fill: string;
  border?: string;
  /** Espessura da borda. */
  bw?: number;
  /** Tamanho do degrau do canto. */
  u?: number;
  /** Altura da sombra sob a moldura. */
  shadow?: number;
  shadowColor?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

export function PixelFrame({ children, fill, border, bw = PX, u = PX, shadow = PX, shadowColor, style, contentStyle }: FrameProps) {
  const { colors } = useTheme();
  return (
    <View style={[{ marginBottom: shadow }, style]}>
      {shadow > 0 && <Stepped color={shadowColor ?? colors.shadow} dy={shadow} u={u} />}
      <Stepped color={border ?? colors.outline} u={u} />
      <Stepped color={fill} inset={bw} u={u} />
      {/* Camadas separadas: o espaço da borda não interfere no espaçamento do conteúdo. */}
      <View style={{ padding: bw, flexShrink: 1 }}>
        <View style={[{ flexShrink: 1 }, contentStyle]}>{children}</View>
      </View>
    </View>
  );
}

// ---------- Botão ----------

type Variant = 'primary' | 'secondary' | 'accent' | 'plain';

function variantColors(c: Colors, v: Variant) {
  switch (v) {
    case 'primary':
      return { bg: c.primary, text: c.onColor };
    case 'secondary':
      return { bg: c.secondary, text: c.mode === 'dark' ? c.onColor : c.card };
    case 'accent':
      // Tom escuro da própria cor do botão: mais suave que o preto.
      return { bg: c.accent, text: mix(c.accent, c.outline, c.mode === 'dark' ? 0.75 : 0.6) };
    default:
      return { bg: c.card, text: c.text };
  }
}

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  accessibilityLabel?: string;
  compact?: boolean;
  /** Cor de fundo personalizada (substitui a da variante). */
  fill?: string;
  /** Esmaecer quando desativado (padrão: sim). */
  dim?: boolean;
}

export function PixelButton({ label, onPress, variant = 'primary', size = 15, disabled, style, children, accessibilityLabel, compact, fill, dim = true }: ButtonProps) {
  const { colors } = useTheme();
  const c = variantColors(colors, variant);
  return (
    <Pressable onPress={onPress} disabled={disabled} style={style} hitSlop={4} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}>
      {({ pressed }) => (
        <PixelFrame
          fill={fill ?? c.bg}
          shadow={pressed ? 0 : PX}
          style={{ marginTop: pressed ? PX : 0, opacity: disabled && dim ? 0.5 : 1 }}
          contentStyle={{
            paddingVertical: compact ? 6 : 10,
            paddingHorizontal: 14,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 6,
          }}
        >
          {children}
          {label ? (
            <PixelText size={size} weight="bold" color={c.text} center>
              {label}
            </PixelText>
          ) : null}
        </PixelFrame>
      )}
    </Pressable>
  );
}

// ---------- Barra de progresso ----------

const PILL_H = PX * 3;

/**
 * Pílula pixelada: cantos cortados em degrau, sombrinha de 1 pixel embaixo
 * e, quando preenchida, um brilho na linha de cima.
 */
function Pill({
  color,
  shadow,
  shine,
  style,
  roundLeft = true,
  roundRight = true,
}: {
  color: string;
  shadow: string;
  shine?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Arredonda (em degrau) só as pontas externas; as divisões internas ficam retas. */
  roundLeft?: boolean;
  roundRight?: boolean;
}) {
  const layer = (top: number, c: string) => (
    <>
      <View style={{ position: 'absolute', left: roundLeft ? PX : 0, right: roundRight ? PX : 0, top, height: PILL_H, backgroundColor: c }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: top + PX, height: PILL_H - PX * 2, backgroundColor: c }} />
    </>
  );
  return (
    <View style={[{ height: PILL_H + PX }, style]}>
      {layer(PX, shadow)}
      {layer(0, color)}
      {shine && (
        <View
          style={{ position: 'absolute', left: roundLeft ? PX * 2 : 0, right: roundRight ? PX * 2 : 0, top: 0, height: PX, backgroundColor: 'rgba(255,255,255,0.45)' }}
        />
      )}
    </View>
  );
}

/** Barra de progresso com pílulas pixeladas (segmentada quando a meta é pequena). */
export function PixelProgress({ value, max }: { value: number; max: number; height?: number }) {
  const { colors } = useTheme();
  const segmented = max > 1 && max <= 12;
  const fill = value >= max ? colors.primary : colors.water;
  const fillShadow = mix(fill, colors.outline, 0.35);
  const trackShadow = mix(colors.track, colors.outline, 0.15);

  if (segmented) {
    // Pedaços separados por um vão transparente (aparece o fundo, seja qual for).
    // Cantos retos nas divisões; arredondado só nas duas extremidades da barra.
    return (
      <View style={{ flexDirection: 'row', gap: PX }}>
        {Array.from({ length: max }, (_, i) => {
          const on = i < value;
          return (
            <Pill
              key={i}
              style={{ flex: 1 }}
              color={on ? fill : colors.track}
              shadow={on ? fillShadow : trackShadow}
              shine={on}
              roundLeft={i === 0}
              roundRight={i === max - 1}
            />
          );
        })}
      </View>
    );
  }
  const pct = Math.min(value, max) / max;
  return (
    <View>
      <Pill color={colors.track} shadow={trackShadow} />
      {pct > 0 && (
        <Pill
          color={fill}
          shadow={fillShadow}
          shine
          roundRight={pct >= 1}
          style={{ position: 'absolute', left: 0, top: 0, width: `${pct * 100}%`, minWidth: PX * 2 }}
        />
      )}
    </View>
  );
}

// ---------- Terra arada ----------

export function Soil({ height = 14 }: { height?: number }) {
  return (
    <View style={{ height, backgroundColor: SCENE.soil, borderTopWidth: 3, borderTopColor: SCENE.soilDark, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: 4, right: 4, top: Math.round(height * 0.35), height: 2, backgroundColor: SCENE.soilDark }} />
      <View style={{ position: 'absolute', left: 10, right: 10, top: Math.round(height * 0.7), height: 2, backgroundColor: SCENE.soilDark }} />
    </View>
  );
}

// ---------- Rolagem padronizada ----------

const SCROLL_CLASS = 'bloomie-scroll';

/**
 * Na web, a barra de rolagem fica invisível e só aparece com o mouse por cima
 * (sem mudar a largura do conteúdo). No celular ela não é exibida: basta
 * arrastar o conteúdo com o dedo em qualquer ponto.
 */
function useHoverScrollbar(c: Colors) {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    let style = document.getElementById(SCROLL_CLASS + '-style');
    if (!style) {
      style = document.createElement('style');
      style.id = SCROLL_CLASS + '-style';
      document.head.appendChild(style);
    }
    const sel = `[id^="${SCROLL_CLASS}"]`;
    style.textContent = [
      `${sel} { scrollbar-width: thin; scrollbar-color: transparent transparent; }`,
      `${sel}:hover { scrollbar-color: ${c.primary} transparent; }`,
      `${sel}::-webkit-scrollbar { width: 8px; background: transparent; }`,
      `${sel}::-webkit-scrollbar-thumb { background: transparent; }`,
      `${sel}:hover::-webkit-scrollbar-thumb { background: ${c.primary}; border: 2px solid ${c.outline}; }`,
    ].join('\n');
  }, [c]);
}

export function ThemedScrollView({ id, ...props }: ScrollViewProps & { id: string }) {
  const { colors } = useTheme();
  useHoverScrollbar(colors);
  return (
    <ScrollView
      nativeID={`${SCROLL_CLASS}-${id}`}
      showsVerticalScrollIndicator={Platform.OS === 'web'}
      showsHorizontalScrollIndicator={false}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      {...props}
    />
  );
}
