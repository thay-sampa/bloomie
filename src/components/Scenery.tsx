import { memo, ReactNode, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import {
  BUNNY, BUSH_ROUND, CHEST, CHICK, CHICKEN, CRATE, FIREFLY, FLOWER, HAY, LANTERN, LILY, MOON, MUSHROOM,
  POND_BIG, SCARECROW, STONE, SUN, TALL_GRASS, TREE_BIG, TREE_SMALL, TUFT,
} from '../data/sprites';
import { PX, SceneTheme, snap, useTheme } from '../theme';
import { mix } from '../utils/rasterize';
import { PixelSprite } from './pixel';

// ================= hora do dia =================

export type Period = 'dawn' | 'day' | 'dusk' | 'night';

export function currentPeriod(date = new Date()): Period {
  const h = date.getHours();
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 19) return 'dusk';
  return 'night';
}

/** Tinta aplicada sobre o cenário conforme a hora do dia. */
export const PERIOD_TINT: Record<Period, string> = {
  dawn: 'rgba(240,160,150,0.12)',
  day: 'transparent',
  dusk: 'rgba(225,115,60,0.16)',
  // A noite não é uma tinta: é desenhada por <NightSky> (luar, vinheta e lampião).
  night: 'transparent',
};

/** Ícone do período (sol, sol baixo, lua) para o cabeçalho. */
export function PeriodIcon({ period }: { period: Period }) {
  if (period === 'night') return <PixelSprite sprite={MOON} scale={PX} />;
  return <PixelSprite sprite={SUN} scale={PX} colors={period === 'day' ? undefined : { Y: '#f4a65e', y: '#d9773f', K: '#f9cf96' }} />;
}

// ================= helpers de animação =================

export function usePingPong(duration: number, delay = 0, active = true) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) return; // não roda animação que não aparece
    const a = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [v, duration, delay, active]);
  return v;
}

/** Gerador pseudoaleatório com semente fixa: o cenário fica sempre igual. */
export function seeded(seed: number) {
  seed = (Math.abs(Math.round(seed)) % 2147483646) + 1;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  // Os primeiros valores de sementes pequenas são muito baixos: descarta-os.
  for (let i = 0; i < 4; i++) next();
  return next;
}


/** Sombra oval em degraus de pixel. Medidas em pixels de arte. */
function Shadow({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const c = 'rgba(20,40,10,0.22)';
  return (
    <View style={[styles.abs, { left: x, top: y, width: w * PX, height: h * PX }]} pointerEvents="none">
      <View style={[styles.abs, { left: 2 * PX, right: 2 * PX, top: 0, bottom: 0, backgroundColor: c }]} />
      <View style={[styles.abs, { left: 0, right: 0, top: PX, bottom: PX, backgroundColor: c }]} />
    </View>
  );
}

/** Sprite posicionada na grade de pixels de arte. */
function S({ sprite, x, y, colors, outline }: { sprite: string[]; x: number; y: number; colors?: Record<string, string>; outline?: boolean }) {
  return <PixelSprite sprite={sprite} scale={PX} colors={colors} outline={outline} style={[styles.abs, { left: snap(x), top: snap(y) }]} />;
}

// ================= caminhos de terra =================

const PATH_W = 8 * PX;

/** Caminho de terra com bordas irregulares (tudo na grade de pixels de arte). */
function DirtPath({ x, y, length, vertical, seed, sc }: { x: number; y: number; length: number; vertical?: boolean; seed: number; sc: SceneTheme }) {
  const bits = useMemo(() => {
    const rnd = seeded(seed);
    const edge: { at: number; side: 0 | 1; out: boolean; size: number }[] = [];
    for (let at = 0; at < length; at += (2 + Math.round(rnd() * 4)) * PX) {
      edge.push({ at, side: rnd() > 0.5 ? 1 : 0, out: rnd() > 0.45, size: (1 + Math.round(rnd() * 2)) * PX });
    }
    const pebbles = Array.from({ length: Math.round(length / 30) }, () => ({
      at: snap(rnd() * length),
      off: (2 + Math.round(rnd() * 4)) * PX,
    }));
    return { edge, pebbles };
  }, [seed, length]);

  const X = snap(x);
  const Y = snap(y);
  const box = (along: number, across: number, lenA: number, lenB: number) =>
    vertical ? { left: X + across, top: Y + along, width: lenB, height: lenA } : { left: X + along, top: Y + across, width: lenA, height: lenB };

  return (
    <>
      <View style={[styles.abs, box(0, 0, length, PATH_W), { backgroundColor: sc.path }]} />
      {bits.edge.map((e, i) => {
        const across = e.side === 0 ? (e.out ? -PX : 0) : e.out ? PATH_W : PATH_W - PX;
        return <View key={i} style={[styles.abs, box(e.at, across, e.size, PX), { backgroundColor: e.out ? sc.path : sc.grass }]} />;
      })}
      <View style={[styles.abs, box(0, PATH_W - PX, length, PX), { backgroundColor: sc.pathDark }]} />
      {bits.pebbles.map((p, i) => (
        <View key={`p${i}`} style={[styles.abs, box(p.at, p.off, PX, PX), { backgroundColor: sc.pathDark }]} />
      ))}
    </>
  );
}

// ================= bichos =================

function Wanderer({
  area,
  seed,
  children,
  speed = 26,
  peck,
}: {
  area: { x: number; y: number; w: number; h: number };
  seed: number;
  children: ReactNode;
  speed?: number;
  peck?: boolean;
}) {
  const x = useRef(new Animated.Value(area.x)).current;
  const y = useRef(new Animated.Value(area.y)).current;
  const flip = useRef(new Animated.Value(1)).current;
  const tilt = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rnd = seeded(seed);
    // Pontos na grade de pixels de arte: o bicho anda sempre "no pixel".
    const pts = Array.from({ length: 5 }, () => ({ x: snap(area.x + rnd() * area.w), y: snap(area.y + rnd() * area.h) }));
    x.setValue(pts[0].x);
    y.setValue(pts[0].y);
    const legs = pts.map((p, i) => {
      const prev = pts[(i - 1 + pts.length) % pts.length];
      const dur = Math.max(600, (Math.hypot(p.x - prev.x, p.y - prev.y) / speed) * 1000);
      return Animated.sequence([
        Animated.timing(flip, { toValue: p.x >= prev.x ? 1 : -1, duration: 1, useNativeDriver: true }),
        Animated.parallel([
          Animated.timing(x, { toValue: p.x, duration: dur, easing: Easing.linear, useNativeDriver: true }),
          Animated.timing(y, { toValue: p.y, duration: dur, easing: Easing.linear, useNativeDriver: true }),
        ]),
        peck
          ? Animated.sequence([
              Animated.timing(tilt, { toValue: 1, duration: 150, useNativeDriver: true }),
              Animated.timing(tilt, { toValue: 0, duration: 150, useNativeDriver: true }),
              Animated.timing(tilt, { toValue: 1, duration: 150, useNativeDriver: true }),
              Animated.timing(tilt, { toValue: 0, duration: 150, useNativeDriver: true }),
              Animated.delay(600 + rnd() * 1500),
            ])
          : Animated.delay(900 + rnd() * 2000),
      ]);
    });
    const a = Animated.loop(Animated.sequence([...legs.slice(1), legs[0]]));
    a.start();
    return () => a.stop();
  }, [area.x, area.y, area.w, area.h, seed, speed, peck, x, y, flip, tilt]);

  return (
    <Animated.View style={{ position: 'absolute', transform: [{ translateX: x }, { translateY: y }] }}>
      <Animated.View
        style={{
          transform: [
            { scaleX: flip },
            { translateY: tilt.interpolate({ inputRange: [0, 1], outputRange: [0, PX] }) },
          ],
        }}
      >
        {children}
      </Animated.View>
    </Animated.View>
  );
}

/** Coelhinho que dá pulinhos (deslocamentos múltiplos do pixel de arte). */
function Bunny({ x, y, fur }: { x: number; y: number; fur: string }) {
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const flip = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const hop = (dx: number) =>
      Animated.parallel([
        Animated.timing(tx, { toValue: dx * PX, duration: 320, easing: Easing.linear, useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(ty, { toValue: -3 * PX, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(ty, { toValue: 0, duration: 160, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        ]),
      ]);
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(flip, { toValue: 1, duration: 1, useNativeDriver: true }),
        hop(5), Animated.delay(500), hop(10), Animated.delay(1800), hop(15),
        Animated.delay(2400),
        Animated.timing(flip, { toValue: -1, duration: 1, useNativeDriver: true }),
        hop(10), Animated.delay(700), hop(5), Animated.delay(400), hop(0),
        Animated.delay(3000),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [tx, ty, flip]);

  return (
    <Animated.View style={{ position: 'absolute', left: snap(x), top: snap(y), transform: [{ translateX: tx }] }}>
      <Shadow x={0} y={6 * PX} w={9} h={3} />
      <Animated.View style={{ transform: [{ translateY: ty }, { scaleX: flip }] }}>
        <PixelSprite sprite={BUNNY} scale={PX} colors={{ E: fur, e: mix(fur, '#5e3c2e', 0.3) }} />
      </Animated.View>
    </Animated.View>
  );
}

// ================= cenário completo =================

interface FarmProps {
  width: number;
  height: number;
  /** Topo e base da área cercada da horta (coordenadas da tela). */
  fieldTop: number;
  fieldBottom: number;
  /** Até onde o cenário fica visível com o painel recolhido. */
  visibleBottom: number;
  night: boolean;
}

/** Topo do quintal (logo abaixo do caminho que passa sob a horta). */
const yardTopFor = (fieldBottom: number) => snap(fieldBottom + 3 * PX) + PATH_W + 3 * PX;
/** Posição do lampião (canto superior esquerdo do sprite). */
const lanternAt = (width: number, fieldBottom: number) => ({ x: snap(width * 0.56), y: yardTopFor(fieldBottom) - 2 * PX });

function FarmSceneImpl({ width, height, fieldTop, fieldBottom, visibleBottom, night }: FarmProps) {
  const { colors } = useTheme();
  const sc = colors.scene;
  const ripple = usePingPong(1800);
  const tallGrass = { H: sc.grassLight, G: mix(sc.grass, sc.grassLight, 0.5), g: sc.grassDark };
  const tree = sc.tree;

  const deco = useMemo(() => {
    const rnd = seeded(21);
    const area = width * height;
    const patches = Array.from({ length: Math.round(area / 6000) }, () => ({
      x: snap(rnd() * width) - 6 * PX,
      y: snap(rnd() * height),
      w: (8 + Math.round(rnd() * 14)) * PX,
      h: (4 + Math.round(rnd() * 4)) * PX,
      light: rnd() > 0.5,
    }));
    const tufts = Array.from({ length: Math.round(area / 3400) }, () => ({ x: snap(rnd() * width), y: snap(rnd() * height) }));
    const flowers = Array.from({ length: Math.round(area / 8000) }, () => ({
      x: snap(rnd() * (width - 12)),
      y: snap(rnd() * (height - 12)),
      c: Math.floor(rnd() * 4),
    }));
    return { patches, tufts, flowers };
  }, [width, height]);

  const pathTop = snap(fieldTop - PATH_W - 3 * PX);
  const pathRightX = snap(width - PATH_W - 2 * PX);
  const pathBottom = snap(fieldBottom + 3 * PX);
  const yardTop = yardTopFor(fieldBottom);
  const yardBottom = Math.max(yardTop + 60, visibleBottom - 6);
  const yardH = yardBottom - yardTop;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: sc.grass }]} pointerEvents="none">
      {/* manchas de grama */}
      {deco.patches.map((p, i) => (
        <View key={`g${i}`} style={[styles.abs, { left: p.x, top: p.y, width: p.w, height: p.h }]}>
          <View style={[styles.abs, { left: 2 * PX, right: 2 * PX, top: 0, bottom: 0, backgroundColor: p.light ? sc.grassLight : sc.grassDark }]} />
          <View style={[styles.abs, { left: 0, right: 0, top: PX, bottom: PX, backgroundColor: p.light ? sc.grassLight : sc.grassDark }]} />
        </View>
      ))}
      {deco.tufts.map((t, i) => (
        <S key={`t${i}`} sprite={TUFT} x={t.x} y={t.y} outline={false} colors={{ g: sc.grassDark }} />
      ))}

      <DirtPath x={0} y={pathTop} length={width} seed={3} sc={sc} />
      <DirtPath x={pathRightX} y={pathTop} length={height - pathTop} vertical seed={5} sc={sc} />
      <DirtPath x={0} y={pathBottom} length={pathRightX + PX} seed={9} sc={sc} />

      {deco.flowers.map((f, i) => (
        <S key={`f${i}`} sprite={FLOWER} x={f.x} y={f.y} colors={{ X: sc.flowers[f.c] }} />
      ))}

      {/* topo: arbustos e capim ao longo do caminho */}
      <S sprite={BUSH_ROUND} x={-2 * PX} y={pathTop - 9 * PX} colors={tree} />
      <S sprite={TALL_GRASS} x={width * 0.42} y={pathTop - 8 * PX} colors={tallGrass} />
      <S sprite={BUSH_ROUND} x={width - 14 * PX} y={pathTop - 9 * PX} colors={tree} />

      {/* quintal abaixo da horta */}
      {yardH > 40 && (
        <>
          <Shadow x={-4 * PX} y={yardTop + 24 * PX} w={30} h={5} />
          <S sprite={TREE_BIG} x={-8 * PX} y={yardTop - 2 * PX} colors={tree} />

          <View style={[styles.abs, { left: snap(width * 0.36), top: snap(yardTop + Math.min(16 * PX, yardH * 0.3)) }]}>
            <PixelSprite sprite={POND_BIG} scale={PX} colors={{ S: mix('#d6cfb0', sc.grass, 0.15), s: mix('#a8a184', sc.grass, 0.2) }} />
            {[{ l: 12, t: 4, w: 4 }, { l: 20, t: 8, w: 3 }].map((r, i) => (
              <Animated.View
                key={i}
                style={{
                  position: 'absolute', left: r.l * PX, top: r.t * PX, width: r.w * PX, height: PX, backgroundColor: 'rgba(255,255,255,0.85)',
                  transform: [{ translateX: ripple.interpolate({ inputRange: [0, 1], outputRange: i ? [PX, -PX] : [-PX, PX] }) }],
                }}
              />
            ))}
            <PixelSprite sprite={LILY} scale={PX} style={{ position: 'absolute', left: 25 * PX, top: 4 * PX }} />
          </View>

          <S sprite={HAY} x={pathRightX - 26 * PX} y={yardTop} />
          <S sprite={HAY} x={pathRightX - 14 * PX} y={yardTop + 2 * PX} />
          <S sprite={CRATE} x={pathRightX - 16 * PX} y={yardTop + 12 * PX} />
          <S sprite={CHEST} x={pathRightX - 16 * PX} y={yardTop + 24 * PX} />
          <S sprite={TALL_GRASS} x={width * 0.3} y={yardTop + 2 * PX} colors={tallGrass} />
          <S sprite={MUSHROOM} x={26 * PX} y={yardTop + 30 * PX} />
          {yardH > 130 && <S sprite={SCARECROW} x={width * 0.6} y={yardBottom - 20 * PX} />}
          {yardH > 130 && <S sprite={TREE_SMALL} x={pathRightX - 10 * PX} y={yardBottom - 24 * PX} colors={tree} />}
          {[0, 1, 2].map((i) => (
            <S key={`st${i}`} sprite={STONE} x={width * 0.24 + i * 7 * PX} y={yardBottom - (4 + (i % 2) * 3) * PX} />
          ))}

          <Wanderer area={{ x: width * 0.08, y: yardTop + 30 * PX, w: width * 0.45, h: Math.max(PX * 6, yardH - 44 * PX) }} seed={4} peck>
            <PixelSprite sprite={CHICKEN} scale={PX} />
          </Wanderer>
          <Wanderer area={{ x: width * 0.3, y: yardTop + 34 * PX, w: width * 0.3, h: Math.max(PX * 6, yardH - 48 * PX) }} seed={8} peck>
            <PixelSprite sprite={CHICKEN} scale={PX} colors={{ W: '#c9783f', e: '#9c5a2c' }} />
          </Wanderer>
          <Wanderer area={{ x: width * 0.15, y: yardTop + 36 * PX, w: width * 0.4, h: Math.max(PX * 6, yardH - 46 * PX) }} seed={15} speed={32} peck>
            <PixelSprite sprite={CHICK} scale={PX} />
          </Wanderer>
        </>
      )}

      {/* lampião na esquina dos caminhos (acende à noite) */}
      <View style={[styles.abs, { left: lanternAt(width, fieldBottom).x, top: lanternAt(width, fieldBottom).y }]}>
        {/* À noite o brilho é desenhado por cima do luar, em <NightSky>. */}
        <PixelSprite sprite={LANTERN} scale={PX} lit={night} colors={night ? { Y: '#ffe08a', K: '#fff7d0' } : { Y: '#cfc7a0', K: '#e9e2c0' }} />
      </View>

      <Bunny x={width * 0.2} y={pathTop - 9 * PX} fur={colors.mode === 'dark' ? '#cdbfb2' : '#ead6c4'} />
    </View>
  );
}

// ================= vaga-lumes (à noite) =================

function Firefly({ area, seed }: { area: { w: number; h: number }; seed: number }) {
  const glow = usePingPong(1100 + (seed % 5) * 250, (seed % 4) * 300);
  const drift = usePingPong(3000 + (seed % 3) * 700);
  const pos = useMemo(() => {
    const rnd = seeded(seed);
    return { left: snap(rnd() * (area.w - 12)), top: snap(rnd() * (area.h - 12)) };
  }, [area.w, area.h, seed]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        ...pos,
        opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.1, 1] }),
        transform: [
          { translateY: drift.interpolate({ inputRange: [0, 1], outputRange: [0, -5 * PX] }) },
          { translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [0, 3 * PX] }) },
        ],
      }}
    >
      <PixelSprite sprite={FIREFLY} scale={PX} outline={false} lit />
    </Animated.View>
  );
}

function CrittersImpl({ width, height, period }: { width: number; height: number; period: Period }) {
  const area = { w: width, h: height };
  if (period !== 'night') return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {[11, 23, 37, 41, 59, 67, 83, 97].map((s) => (
        <Firefly key={s} area={area} seed={s} />
      ))}
    </View>
  );
}

// ================= noite =================

/**
 * Luzes da noite, por cima do cenário. O luar em si (cores frias) é feito
 * recolorindo o cenário com <NightProvider>, não com uma camada por cima.
 */
/** Degraus da vinheta (de fora para dentro): bordas mais escuras, centro iluminado. */
const VIGNETTE = [
  { inset: 0, width: 3 * PX, color: 'rgba(14,22,58,0.22)' },
  { inset: 3 * PX, width: 4 * PX, color: 'rgba(14,22,58,0.12)' },
  { inset: 7 * PX, width: 5 * PX, color: 'rgba(14,22,58,0.06)' },
];
/** Poça de luz do lampião, em degraus de pixel (largura x altura em pixels de arte). */
const POOL = [
  { w: 46, h: 22 },
  { w: 36, h: 18 },
  { w: 26, h: 14 },
  { w: 16, h: 10 },
];

function NightSkyImpl({ width, fieldBottom }: { width: number; fieldBottom: number }) {
  const glow = usePingPong(1600);
  const lamp = lanternAt(width, fieldBottom);
  // Centro da luz: na base do lampião.
  const cx = lamp.x + 3 * PX;
  const cy = lamp.y + 9 * PX;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {VIGNETTE.map((v, i) => (
        <View
          key={i}
          style={[styles.abs, { left: v.inset, right: v.inset, top: v.inset, bottom: v.inset, borderWidth: v.width, borderColor: v.color }]}
        />
      ))}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }) }]}>
        {POOL.map((p, i) => {
          const w = p.w * PX;
          const h = p.h * PX;
          // Cada degrau é uma "elipse" de 3 retângulos sem cantos.
          return (
            <View key={i} style={[styles.abs, { left: snap(cx - w / 2), top: snap(cy - h / 2), width: w, height: h }]}>
              <View style={[styles.glow, { left: 4 * PX, right: 4 * PX, top: 0, bottom: 0 }]} />
              <View style={[styles.glow, { left: 2 * PX, right: 2 * PX, top: PX, bottom: PX }]} />
              <View style={[styles.glow, { left: 0, right: 0, top: 3 * PX, bottom: 3 * PX }]} />
            </View>
          );
        })}
      </Animated.View>
    </View>
  );
}

/** Memorizados: o cenário só é redesenhado se o tamanho ou o horário mudar. */
export const FarmScene = memo(FarmSceneImpl);
export const Critters = memo(CrittersImpl);
export const NightSky = memo(NightSkyImpl);

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  glow: { position: 'absolute', backgroundColor: 'rgba(255,214,120,0.07)' },
});
