import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { CategoryIcon } from '../components/CategoryIcon';
import { ModalFrame } from '../components/ModalFrame';
import { PixelButton, PixelFrame, PixelProgress, PixelSprite, PixelText, Soil } from '../components/pixel';
import { daysGrown, daysToNextStage, isDone, PLANTS, spriteFor, stageFor, stageName } from '../data/plants';
import { FLOWER, MARK_CHECK, MARK_X, TUFT } from '../data/sprites';
import { makeStyles, PX, useTheme } from '../theme';
import { Habit } from '../types';
import { addDays, formatFriendly, weekdayLetter } from '../utils/date';

interface Props {
  habit: Habit | null;
  today: string;
  onClose: () => void;
  onCheckIn: (delta: number) => void;
  onReplant: () => void;
  onRemove: () => void;
  onEdit: () => void;
}

export function HabitDetailModal({ habit, today, onClose, onCheckIn, onReplant, onRemove, onEdit }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [confirmRemove, setConfirmRemove] = useState(false);
  useEffect(() => setConfirmRemove(false), [habit?.id]);

  if (!habit) return null;

  const dead = habit.status === 'dead';
  const grown = daysGrown(habit, today);
  const stage = stageFor(grown);
  const value = habit.log[today] ?? 0;
  const next = daysToNextStage(grown);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const packet = PLANTS[habit.plant].packet;

  return (
    <ModalFrame
      visible
      title={habit.name}
      icon={<CategoryIcon category={habit.category} />}
      onClose={onClose}
      accent={dead ? colors.accent : packet.X}
    >
      {/* mini cenário com a planta (mesma escala do resto do app) */}
      <PixelFrame fill={colors.scene.grass} shadow={0} contentStyle={styles.scene}>
        <View style={[styles.patch, { left: 3 * PX, top: 3 * PX, backgroundColor: colors.scene.grassLight }]} />
        <View style={[styles.patch, { right: 6 * PX, top: 9 * PX, backgroundColor: colors.scene.grassDark }]} />
        <PixelSprite sprite={TUFT} scale={PX} outline={false} colors={{ g: colors.scene.grassDark }} style={{ position: 'absolute', left: 10 * PX, top: 4 * PX }} />
        <PixelSprite sprite={FLOWER} scale={PX} colors={{ X: packet.Z }} style={{ position: 'absolute', right: 12 * PX, top: 3 * PX }} />
        <PixelSprite sprite={FLOWER} scale={PX} colors={{ X: colors.scene.flowers[0] }} style={{ position: 'absolute', left: 6 * PX, bottom: 11 * PX }} />
        <View style={[styles.bed, { backgroundColor: colors.scene.soil }]}>
          <View style={{ height: PX, backgroundColor: colors.scene.soilDark }} />
        </View>
        <PixelSprite sprite={spriteFor(habit, stage)} scale={PX} style={{ position: 'absolute', bottom: 3 * PX, alignSelf: 'center' }} />
      </PixelFrame>

      <View style={{ alignItems: 'center', gap: 4 }}>
        <PixelText size={21} weight="bold" color={dead ? colors.accentDark : undefined}>
          {PLANTS[habit.plant].name} · {stageName(habit, stage)}
        </PixelText>
        <PixelText size={14} soft center>
          {dead
            ? `A meta de ${formatFriendly(habit.diedOn!)} não foi cumprida.`
            : next === null
              ? 'Planta adulta! Continue cuidando dela.'
              : next === 1
                ? 'Falta 1 dia de meta cumprida para ela crescer.'
                : `Faltam ${next} dias de meta cumprida para ela crescer.`}
        </PixelText>
      </View>

      {dead ? (
        <PixelButton label="Replantar semente" variant="primary" onPress={onReplant} />
      ) : (
        <View style={{ gap: 8 }}>
          <Label>Hoje</Label>
          <View style={styles.todayRow}>
            <PixelButton label="−" variant="plain" size={20} compact style={styles.stepBtn} onPress={() => onCheckIn(-1)} disabled={value === 0} />
            <View style={{ flex: 1, marginHorizontal: 12 }}>
              <PixelProgress value={value} max={habit.goal} height={16} />
              <PixelText size={14} weight="medium" center style={{ marginTop: 6 }}>
                {value} de {habit.goal} {habit.unit}
              </PixelText>
            </View>
            <PixelButton label="+" variant="secondary" size={20} compact style={styles.stepBtn} onPress={() => onCheckIn(1)} disabled={value >= habit.goal} />
          </View>
        </View>
      )}

      <View style={{ gap: 8 }}>
        <Label>Últimos 7 dias</Label>
        <View style={styles.week}>
          {week.map((d) => {
            const ok = isDone(habit, d);
            const before = d < habit.createdAt;
            const isToday = d === today;
            const bg = ok ? colors.primary : before ? colors.surfaceDark : isToday ? colors.card : colors.accentLight;
            return (
              <View key={d} style={{ alignItems: 'center', flex: 1, gap: 4 }}>
                <PixelFrame
                  fill={bg}
                  border={isToday ? colors.secondary : before ? colors.surfaceShade : colors.outline}
                  shadow={0}
                  contentStyle={styles.day}
                >
                  {ok ? (
                    <PixelSprite sprite={MARK_CHECK} scale={PX} outline={false} colors={{ E: colors.onColor }} />
                  ) : before || isToday ? null : (
                    <PixelSprite sprite={MARK_X} scale={PX} outline={false} colors={{ E: colors.accentDark }} />
                  )}
                </PixelFrame>
                <PixelText size={12} soft weight={isToday ? 'bold' : 'regular'}>
                  {weekdayLetter(d)}
                </PixelText>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.stats}>
        <Stat label="sequência atual" value={dead ? 0 : grown} />
        <Stat label="melhor sequência" value={habit.bestStreak} />
        <Stat label="vezes que murchou" value={habit.deaths} />
      </View>

      <View style={styles.actions}>
        <PixelButton label="Editar hábito" variant="secondary" size={14} onPress={onEdit} style={{ flex: 1 }} />
      </View>
      <PixelButton
        label={confirmRemove ? 'Toque de novo para remover' : 'Remover hábito'}
        variant={confirmRemove ? 'accent' : 'plain'}
        size={14}
        onPress={() => (confirmRemove ? onRemove() : setConfirmRemove(true))}
      />
    </ModalFrame>
  );
}

function Label({ children }: { children: string }) {
  return (
    <PixelText size={14} weight="bold" heading>
      {children}
    </PixelText>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <PixelFrame fill={colors.card} shadow={0} style={{ flex: 1 }} contentStyle={styles.stat}>
      <PixelText size={22} weight="bold">
        {value}
      </PixelText>
      <PixelText size={12} soft center>
        {label}
      </PixelText>
    </PixelFrame>
  );
}

const useStyles = makeStyles(() => ({
  scene: { height: 28 * PX, overflow: 'hidden' },
  patch: { position: 'absolute', width: 14 * PX, height: 4 * PX },
  bed: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 7 * PX },
  todayRow: { flexDirection: 'row', alignItems: 'center' },
  stepBtn: { width: 50 },
  week: { flexDirection: 'row' },
  day: { width: 10 * PX, height: 10 * PX, alignItems: 'center', justifyContent: 'center', padding: 0 },
  stats: { flexDirection: 'row', gap: 10 },
  actions: { flexDirection: 'row', gap: 10 },
  stat: { alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4 },
}));
