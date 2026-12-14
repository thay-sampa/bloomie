import * as Haptics from 'expo-haptics';
import { memo, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import { daysGrown, PLANTS, stageFor, stageName } from '../data/plants';
import { CategoryIcon } from './CategoryIcon';
import { DROP, PACKET, PACKET_WINDOW, Sprite } from '../data/sprites';
import { makeStyles, useTheme, PX } from '../theme';
import { Habit, PlantType } from '../types';
import { PixelButton, PixelFrame, PixelProgress, PixelSprite, PixelText } from './pixel';

const CHECK: Sprite = ['......EE', '.....EE.', 'EE..EE..', '.EEEE...', '..EE....'];

export function haptic(kind: 'tap' | 'success') {
  if (Platform.OS === 'web') return;
  (kind === 'tap'
    ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  ).catch(() => {});
}

/** Saquinho de sementes com o desenho da planta adulta na janelinha. */
export function SeedPacket({ plant, scale = PX }: { plant: PlantType; scale?: number }) {
  const info = PLANTS[plant];
  return (
    <View>
      <PixelSprite sprite={PACKET} scale={scale} colors={info.packet} />
      <PixelSprite
        sprite={info.adult}
        scale={scale}
        style={{ position: 'absolute', left: PACKET_WINDOW.x * scale, top: PACKET_WINDOW.y * scale }}
      />
    </View>
  );
}

interface Props {
  habit: Habit;
  today: string;
  onWater: (id: string) => void;
  onReplant: (id: string) => void;
  onOpen: (id: string) => void;
}

/** Memorizado: ao regar, só o cartão daquele hábito é redesenhado. */
export const CheckInCard = memo(function CheckInCard({ habit, today, onWater, onReplant, onOpen }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const value = habit.log[today] ?? 0;
  const done = value >= habit.goal;
  const dead = habit.status === 'dead';
  const stage = stageFor(daysGrown(habit, today));
  const info = PLANTS[habit.plant];

  const wiggle = useRef(new Animated.Value(0)).current;
  const drops = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const plus = useRef(new Animated.Value(0)).current;

  const water = () => {
    haptic(value + 1 >= habit.goal ? 'success' : 'tap');
    onWater(habit.id);
    drops.forEach((d) => d.setValue(0));
    plus.setValue(0);
    wiggle.setValue(0);
    Animated.parallel([
      Animated.stagger(90, drops.map((d) => Animated.timing(d, { toValue: 1, duration: 420, easing: Easing.in(Easing.quad), useNativeDriver: true }))),
      Animated.timing(wiggle, { toValue: 1, duration: 520, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(plus, { toValue: 1, duration: 800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  };

  const rotate = wiggle.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: ['0deg', '-7deg', '6deg', '-4deg', '2deg', '0deg'],
  });

  return (
    <PixelFrame fill={dead ? colors.accentLight : colors.card} contentStyle={styles.card}>
      <View style={[styles.stripe, { backgroundColor: info.packet.X }]} />
      <Pressable style={styles.main} onPress={() => onOpen(habit.id)} accessibilityLabel={`Ver detalhes de ${habit.name}`}>
        <Animated.View style={{ transform: [{ rotate }], opacity: dead ? 0.55 : 1 }}>
          <SeedPacket plant={habit.plant} />
          {drops.map((d, i) => (
            <Animated.View
              key={i}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: (6 + i * 6) * PX,
                top: -6,
                opacity: d.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
                transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [-3 * PX, 12 * PX] }) }],
              }}
            >
              <PixelSprite sprite={DROP} scale={PX} />
            </Animated.View>
          ))}
        </Animated.View>

        <View style={styles.info}>
          <View style={styles.titleRow}>
            <CategoryIcon category={habit.category} />
            <PixelText size={16} weight="bold" numberOfLines={2} style={{ flex: 1 }}>
              {habit.name}
            </PixelText>
          </View>
          <PixelText size={12} soft={!dead} color={dead ? colors.accentDark : undefined} numberOfLines={1} style={{ marginTop: 2 }}>
            {info.name} · {stageName(habit, stage)}
          </PixelText>
          {dead ? (
            <PixelText size={12} style={{ marginTop: 8 }}>
              Murchou! Replante para recomeçar.
            </PixelText>
          ) : (
            <>
              <View style={{ marginTop: 10 }}>
                <PixelProgress value={value} max={habit.goal} />
              </View>
              <PixelText size={12} soft style={{ marginTop: 4 }}>
                {value} de {habit.goal} {habit.unit}
              </PixelText>
            </>
          )}
        </View>
      </Pressable>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.plus,
          {
            opacity: plus.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateY: plus.interpolate({ inputRange: [0, 1], outputRange: [4, -22] }) }],
          },
        ]}
      >
        <PixelText size={16} weight="bold" color={colors.secondary}>
          +1
        </PixelText>
      </Animated.View>

      <View style={[styles.action, dead && styles.actionWide]}>
        {dead ? (
          <PixelButton label="Replantar" variant="accent" size={13} compact onPress={() => onReplant(habit.id)} />
        ) : done ? (
          <PixelButton label="" variant="primary" disabled dim={false} accessibilityLabel="Meta cumprida">
            <PixelSprite sprite={CHECK} scale={PX} outline={false} colors={{ E: colors.onColor }} />
          </PixelButton>
        ) : (
          <PixelButton label="+1" variant="secondary" size={14} onPress={water} accessibilityLabel={`Regar ${habit.name}`}>
            <PixelSprite sprite={DROP} scale={PX} />
          </PixelButton>
        )}
      </View>
    </PixelFrame>
  );
});

const useStyles = makeStyles(() => ({
  card: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingLeft: 16, paddingRight: 12, gap: 10 },
  stripe: { position: 'absolute', left: 2, top: 10, bottom: 10, width: 4 },
  main: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  plus: { position: 'absolute', right: 30, top: 4 },
  action: { width: 66 },
  // 'Replantar' é mais largo: a área acompanha o botão, que fica centralizado.
  actionWide: { width: 'auto', alignItems: 'center' },
}));
