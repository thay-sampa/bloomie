import { Fragment, memo, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { ADULT_STAGE, daysGrown, PLANTS, spriteFor, stageFor } from '../data/plants';
import { DROP, POST, SPARKLE, WATERING_CAN } from '../data/sprites';
import { PX, SCENE, snap, useTheme } from '../theme';
import { Habit } from '../types';
import { mix } from '../utils/rasterize';
import { PixelSprite } from './pixel';
import { seeded, usePingPong } from './Scenery';

/** Tamanho de uma planta na tela (16x16 + contorno, na escala única). */
const PLANT = 18 * PX;
const SIDE = 4 * PX;
const RIM = 4 * PX; // borda de terra batida entre a cerca e a terra arada
const ROW_H = 16 * PX;
const PAD_TOP = 6 * PX;

interface FieldProps {
  habits: Habit[];
  today: string;
  width: number;
  ticks: Record<string, number>;
  onSelect: (id: string) => void;
}

/** Canteiro cercado: cerca, borda de terra batida e terra arada com as plantas em fileiras. */
function FieldImpl({ habits, today, width, ticks, onSelect }: FieldProps) {
  const { colors } = useTheme();
  const sc = colors.scene;
  const n = habits.length;
  const perRow = n <= 3 ? 3 : n <= 8 ? 4 : 5;
  const rows = Math.max(2, Math.ceil(n / perRow));

  const outerW = snap(width - SIDE * 2);
  const soilW = outerW - RIM * 2;
  const soilH = PAD_TOP + rows * ROW_H + 2 * PX;
  const outerH = soilH + RIM * 2;
  const colW = soilW / perRow;

  const rimColor = mix(sc.path, '#ffffff', 0.08);
  const soilLight = mix(sc.soil, '#ffffff', 0.12);

  const specks = useMemo(() => {
    const rnd = seeded(99);
    return Array.from({ length: Math.round((soilW * soilH) / 750) }, () => ({
      left: snap(rnd() * (soilW - PX)),
      top: snap(rnd() * (soilH - PX)),
      light: rnd() > 0.5,
    }));
  }, [soilW, soilH]);

  const posts = Math.max(3, Math.round(outerW / (9 * PX)));
  const sidePosts = Math.max(2, Math.round(outerH / (9 * PX)));
  const gateFrom = snap(outerW / 2 - 7 * PX);
  const gateTo = snap(outerW / 2 + 7 * PX);

  return (
    <View style={{ marginHorizontal: SIDE, marginTop: 5 * PX, marginBottom: 5 * PX, width: outerW, height: outerH }}>
      {/* borda de terra batida */}
      <View style={[styles.fill, { backgroundColor: rimColor }]}>
        <View style={[styles.rimShade, { backgroundColor: mix(rimColor, sc.pathDark, 0.5) }]} />
      </View>

      {/* terra arada */}
      <View style={[styles.soil, { left: RIM, top: RIM, width: soilW, height: soilH, backgroundColor: sc.soil }]}>
        <View style={[styles.soilTopShade, { backgroundColor: sc.soilDark }]} />
        {specks.map((s, i) => (
          <View key={i} style={[styles.px, { left: s.left, top: s.top, backgroundColor: s.light ? soilLight : sc.soilDark }]} />
        ))}
        {Array.from({ length: rows }, (_, r) => (
          <View key={r} style={{ position: 'absolute', left: 0, right: 0, top: PAD_TOP + r * ROW_H, height: ROW_H }}>
            {/* sulco da fileira */}
            <View style={[styles.furrow, { backgroundColor: sc.soilDark }]}>
              <View style={{ height: PX, backgroundColor: soilLight }} />
            </View>
            {Array.from({ length: perRow }, (_, c) => {
              const h = habits[r * perRow + c];
              const left = snap(colW * (c + 0.5) - PLANT / 2);
              return (
                <Fragment key={h?.id ?? `m${c}`}>
                  {/* montinho de terra marcando a vaga */}
                  <View style={[styles.mound, { left: left + 3 * PX }]}>
                    <View style={[styles.fillInset, { left: PX, right: PX, backgroundColor: soilLight }]} />
                    <View style={[styles.fillInset, { top: PX, bottom: 0, backgroundColor: soilLight }]} />
                    <View style={{ position: 'absolute', left: 3 * PX, right: 3 * PX, top: PX, height: PX, backgroundColor: sc.soilDark }} />
                  </View>
                  {h && (
                    <View style={{ position: 'absolute', left, bottom: 3 * PX }}>
                      <FieldPlant habit={h} today={today} tick={ticks[h.id] ?? 0} onSelect={onSelect} />
                    </View>
                  )}
                </Fragment>
              );
            })}
          </View>
        ))}
      </View>

      {/* cerca de madeira */}
      <Rail x={0} y={-2 * PX} w={outerW} color={sc.fence} />
      <Rail x={0} y={outerH - PX} w={gateFrom} color={sc.fence} />
      <Rail x={gateTo} y={outerH - PX} w={outerW - gateTo} color={sc.fence} />
      <Rail x={-PX} y={-2 * PX} h={outerH + PX} color={sc.fence} vertical />
      <Rail x={outerW - PX} y={-2 * PX} h={outerH + PX} color={sc.fence} vertical />
      {Array.from({ length: posts + 1 }, (_, i) => {
        const x = snap((outerW / posts) * i) - 2 * PX;
        const inGate = x > gateFrom - 2 * PX && x < gateTo;
        return (
          <Fragment key={`p${i}`}>
            <Post x={x} y={-5 * PX} color={sc.fence} />
            {!inGate && <Post x={x} y={outerH - 4 * PX} color={sc.fence} />}
          </Fragment>
        );
      })}
      <Post x={gateFrom - 2 * PX} y={outerH - 4 * PX} color={sc.fence} />
      <Post x={gateTo - 2 * PX} y={outerH - 4 * PX} color={sc.fence} />
      {Array.from({ length: sidePosts - 1 }, (_, i) => {
        const y = snap((outerH / sidePosts) * (i + 1)) - 4 * PX;
        return (
          <Fragment key={`s${i}`}>
            <Post x={-2 * PX} y={y} color={sc.fence} />
            <Post x={outerW - 2 * PX} y={y} color={sc.fence} />
          </Fragment>
        );
      })}
    </View>
  );
}

/** Trilho da cerca: 2 pixels de arte de espessura, com contorno. */
function Rail({ x, y, w, h, color, vertical }: { x: number; y: number; w?: number; h?: number; color: string; vertical?: boolean }) {
  const dark = mix(color, SCENE.outline, 0.55);
  return vertical ? (
    <View style={[styles.abs, { left: x, top: y, width: 2 * PX, height: h, backgroundColor: color, borderRightWidth: PX, borderColor: dark }]} />
  ) : (
    <View style={[styles.abs, { left: x, top: y, width: w, height: 2 * PX, backgroundColor: color }]}>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: PX, backgroundColor: dark }} />
    </View>
  );
}

function Post({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <PixelSprite
      sprite={POST}
      scale={PX}
      colors={{ B: mix(color, '#ffffff', 0.12), b: mix(color, SCENE.outline, 0.35) }}
      style={[styles.abs, { left: x, top: y }]}
    />
  );
}

// ================= planta no terreno =================

interface PlantProps {
  habit: Habit;
  today: string;
  tick: number;
  onSelect: (id: string) => void;
}

/** Memorizada: só a planta que mudou (ou foi regada) é redesenhada. */
const FieldPlant = memo(function FieldPlant({ habit, today, tick, onSelect }: PlantProps) {
  const onPress = () => onSelect(habit.id);
  const dead = habit.status === 'dead';
  const stage = stageFor(daysGrown(habit, today));
  const done = (habit.log[today] ?? 0) >= habit.goal;
  const needsWater = !dead && !done;
  const adult = !dead && stage === ADULT_STAGE;
  const packet = PLANTS[habit.plant].packet;

  const bob = usePingPong(650, 0, needsWater);
  const twinkle = usePingPong(800, (habit.id.charCodeAt(1) % 4) * 200, adult);

  // ----- animação de regar (só deslocamentos em pixels inteiros) -----
  const can = useRef(new Animated.Value(0)).current;
  const drops = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const hop = useRef(new Animated.Value(0)).current;
  const splash = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const lastTick = useRef(tick);

  useEffect(() => {
    if (tick === lastTick.current) return;
    lastTick.current = tick;
    drops.forEach((d) => d.setValue(0));
    splash.setValue(0);
    burst.setValue(0);
    Animated.sequence([
      Animated.timing(can, { toValue: 1, duration: 240, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.delay(650),
      Animated.timing(can, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();
    Animated.sequence([
      Animated.delay(240),
      Animated.parallel([
        Animated.stagger(
          110,
          drops.map((d) => Animated.timing(d, { toValue: 1, duration: 380, easing: Easing.in(Easing.quad), useNativeDriver: true })),
        ),
        Animated.sequence([
          Animated.delay(340),
          Animated.parallel([
            Animated.sequence([
              Animated.timing(hop, { toValue: 1, duration: 120, useNativeDriver: true }),
              Animated.timing(hop, { toValue: 0, duration: 160, easing: Easing.bounce, useNativeDriver: true }),
            ]),
            Animated.timing(splash, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            done
              ? Animated.timing(burst, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true })
              : Animated.delay(0),
          ]),
        ]),
      ]),
    ]).start();
  }, [tick, done, can, drops, hop, splash, burst]);

  const half = PLANT / 2;

  return (
    <Pressable onPress={onPress} style={{ width: PLANT, height: PLANT }} accessibilityLabel={habit.name}>
      <View style={[styles.shadow, { left: 4 * PX, width: PLANT - 8 * PX, bottom: 0 }]} />

      <Animated.View style={{ transform: [{ translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -2 * PX] }) }] }}>
        <PixelSprite sprite={spriteFor(habit, stage)} scale={PX} />
      </Animated.View>

      {/* plaquinha com a cor do saquinho */}
      <View style={[styles.stake, { left: -PX }]} pointerEvents="none">
        <View style={[styles.flag, { backgroundColor: packet.X }]}>
          <View style={{ height: PX, backgroundColor: packet.Z }} />
        </View>
        <View style={styles.stick} />
      </View>

      {needsWater && (
        <Animated.View
          pointerEvents="none"
          style={[styles.bubble, { transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -PX] }) }] }]}
        >
          <PixelSprite sprite={DROP} scale={PX} />
        </Animated.View>
      )}

      {adult &&
        [
          { left: 1 * PX, top: 0, o: [0.1, 1] },
          { left: 13 * PX, top: 5 * PX, o: [1, 0.1] },
        ].map((p, i) => (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={{ position: 'absolute', left: p.left, top: p.top, opacity: twinkle.interpolate({ inputRange: [0, 1], outputRange: p.o }) }}
          >
            <PixelSprite sprite={SPARKLE} scale={PX} outline={false} />
          </Animated.View>
        ))}

      {/* regador + gotas + respingos + brilhos de meta cumprida */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: half - 2 * PX,
          top: -9 * PX,
          opacity: can.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
          transform: [{ translateX: can.interpolate({ inputRange: [0, 1], outputRange: [6 * PX, 0] }) }],
        }}
      >
        <PixelSprite sprite={WATERING_CAN} scale={PX} />
      </Animated.View>
      {drops.map((d, i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: half - 3 * PX + (i - 1) * 3 * PX,
            top: -3 * PX,
            opacity: d.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [0, 10 * PX] }) }],
          }}
        >
          <PixelSprite sprite={DROP} scale={PX} />
        </Animated.View>
      ))}
      {[-1, 1].map((dir) => (
        <Animated.View
          key={dir}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: half - PX,
            bottom: PX,
            opacity: splash.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateX: splash.interpolate({ inputRange: [0, 1], outputRange: [0, dir * 6 * PX] }) },
              { translateY: splash.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, -3 * PX, 0] }) },
            ],
          }}
        >
          <View style={styles.splashDot} />
        </Animated.View>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: half - 3 * PX,
              top: half - 3 * PX,
              opacity: burst.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, snap(Math.cos(angle) * PLANT * 0.6)] }) },
                { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, snap(Math.sin(angle) * PLANT * 0.6)] }) },
              ],
            }}
          >
            <PixelSprite sprite={SPARKLE} scale={PX} outline={false} />
          </Animated.View>
        );
      })}
    </Pressable>
  );
});

export const Field = memo(FieldImpl);

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  fillInset: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  rimShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: PX },
  soil: { position: 'absolute', overflow: 'visible' },
  soilTopShade: { position: 'absolute', left: 0, right: 0, top: 0, height: PX },
  px: { position: 'absolute', width: PX, height: PX },
  furrow: { position: 'absolute', left: PX, right: PX, bottom: PX, height: 3 * PX },
  mound: { position: 'absolute', bottom: 2 * PX, width: 12 * PX, height: 4 * PX },
  shadow: { position: 'absolute', height: 2 * PX, backgroundColor: 'rgba(30,15,8,0.3)' },
  stake: { position: 'absolute', bottom: 0, alignItems: 'center' },
  flag: { width: 4 * PX, height: 3 * PX, borderBottomWidth: PX, borderRightWidth: PX, borderColor: SCENE.outline },
  stick: { width: PX, height: 3 * PX, backgroundColor: SCENE.woodDark },
  bubble: { position: 'absolute', top: -PX, right: -PX },
  splashDot: { width: PX, height: PX, backgroundColor: SCENE.water },
});
