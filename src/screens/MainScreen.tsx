import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, Snap } from '../components/BottomSheet';
import { CheckInCard, haptic } from '../components/CheckInCard';
import { Field } from '../components/Field';
import { PixelButton, PixelFrame, PixelProgress, PixelSprite, PixelText } from '../components/pixel';
import { Critters, currentPeriod, FarmScene, NightSky, PERIOD_TINT } from '../components/Scenery';
import { ICON_HELP, ICON_PALETTE_SIL, LOGO, LOGO_COLORS } from '../data/sprites';
import { Garden } from '../hooks/useGarden';
import { makeStyles, moonlit, NightProvider, useTheme, PX } from '../theme';
import { formatFriendly, greeting } from '../utils/date';
import { AddHabitModal } from './AddHabitModal';
import { HabitDetailModal } from './HabitDetailModal';
import { HelpModal } from './InfoModals';
import { ThemeModal } from './ThemeModal';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const PEEK = 136;
/** Espaço entre o cabeçalho e o canteiro (onde passa o caminho de terra). */
const PATH_GAP = 58;
/** Altura do cartão do cabeçalho (fixa, para posicionar a horta logo abaixo). */
const HEADER_H = 104;

export function MainScreen({ garden }: { garden: Garden }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = Math.min(screenW, 600);
  const period = currentPeriod();
  /** Intensidade do luar (no tema escuro o cenário já é noturno: mais de leve). */
  const moon = period !== 'night' ? 0 : colors.mode === 'dark' ? 0.45 : 1;

  const [adding, setAdding] = useState(false);
  const [help, setHelp] = useState(false);
  const [themes, setThemes] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [ticks, setTicks] = useState<Record<string, number>>({});
  const [fieldBottom, setFieldBottom] = useState(420);
  const openHabit = garden.habits.find((h) => h.id === openId) ?? null;
  const editingHabit = garden.habits.find((h) => h.id === editingId) ?? null;

  const { done, total } = garden.summary;
  const pending = total - done;
  const heights = {
    collapsed: PEEK + insets.bottom,
    mid: Math.round(screenH * 0.48),
    expanded: Math.round(screenH - insets.top - 56),
  };
  const headerTop = insets.top + 10;
  const soilTop = headerTop + HEADER_H + PATH_GAP;
  const fieldAvailable = screenH - heights.mid - soilTop - 8;

  // Ações estáveis (não mudam a cada redesenho), para os cartões e plantas
  // memorizados não serem redesenhados à toa.
  const { checkIn, replant } = garden;
  const water = useCallback(
    (id: string) => {
      checkIn(id, 1);
      setTicks((t) => ({ ...t, [id]: (t[id] ?? 0) + 1 }));
    },
    [checkIn],
  );
  const replantHabit = useCallback(
    (id: string) => {
      haptic('success');
      replant(id);
    },
    [replant],
  );

  const sheetHeader = (snap: Snap) => (
    <View style={styles.sheetHeader}>
      <View style={styles.sheetTitleRow}>
        <View style={{ flex: 1, gap: 2 }}>
          <PixelText size={20} weight="bold" heading>
            Check-in de hoje
          </PixelText>
          <PixelText size={13} soft>
            {total === 0
              ? 'Plante seu primeiro hábito para começar!'
              : pending === 0
                ? 'Tudo regado! Sua horta agradece.'
                : pending === 1
                  ? 'Só falta 1 plantinha com sede!'
                  : `Ainda há ${pending} plantinhas com sede.`}
          </PixelText>
        </View>
        <PixelButton label="+ Plantar" variant="primary" size={14} compact onPress={() => setAdding(true)} />
      </View>
      <View style={styles.progressRow}>
        <View style={{ flex: 1 }}>
          <PixelProgress value={done} max={Math.max(total, 1)} height={14} />
        </View>
        <PixelText size={14} weight="bold" heading>
          {done} de {total}
        </PixelText>
      </View>
      {snap === 'collapsed' && (
        <PixelText size={12} soft center style={{ marginTop: 8 }}>
          Arraste para cima para fazer o check-in
        </PixelText>
      )}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: moonlit(colors.scene.grass, moon) }]}>
      <StatusBar style={period === 'night' || colors.mode === 'dark' ? 'light' : 'dark'} />

      {/* ---------- fazendinha (vista de cima) ---------- */}
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: (screenW - width) / 2, width }}>
        {/* À noite, cenário e horta são recoloridos sob o luar (no tema escuro, mais de leve). */}
        <NightProvider strength={moon}>
          <FarmScene
            width={width}
            height={screenH}
            fieldTop={soilTop}
            fieldBottom={fieldBottom}
            visibleBottom={screenH - heights.collapsed}
            night={period === 'night'}
          />
          <View
            style={{ position: 'absolute', left: 0, right: 0, top: soilTop - 16 }}
            onLayout={(e) => setFieldBottom(Math.round(soilTop - 16 + e.nativeEvent.layout.height - 14))}
          >
            <Field
              habits={garden.habits}
              today={garden.today}
              width={width}
              ticks={ticks}
              onSelect={setOpenId}
            />
          </View>
        </NightProvider>
        {period === 'night' ? (
          <NightSky width={width} fieldBottom={fieldBottom} />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: PERIOD_TINT[period] }]} pointerEvents="none" />
        )}
        <Critters width={width} height={screenH - heights.collapsed} period={period} />
      </View>

      {/* ---------- cabeçalho ---------- */}
      <View style={[styles.headerWrap, { top: headerTop, left: (screenW - width) / 2, width }]}>
        <PixelFrame fill={colors.panel} contentStyle={[styles.header, { height: HEADER_H - 10 }]}>
          <View style={{ flex: 1, gap: 6 }}>
            <View style={styles.logo} accessible accessibilityRole="header" accessibilityLabel="bloomie">
              <PixelSprite sprite={LOGO} scale={PX} colors={LOGO_COLORS} />
            </View>
            <View style={styles.dateRow}>
              <View style={{ flex: 1 }}>
                <PixelText size={14} weight="bold">
                  {greeting()}!
                </PixelText>
                <PixelText size={12} soft numberOfLines={1}>
                  {capitalize(formatFriendly(garden.today))}
                  {garden.dayOffset > 0 ? ` · demo +${garden.dayOffset} ${garden.dayOffset === 1 ? 'dia' : 'dias'}` : ''}
                </PixelText>
              </View>
            </View>
          </View>
          <View style={styles.topButtons}>
            {/* Botões iguais: mesmo tamanho, mesma cor, ícones em silhueta. */}
            {[
              { icon: ICON_PALETTE_SIL, label: 'Mudar tema', onPress: () => setThemes(true) },
              { icon: ICON_HELP, label: 'Como funciona', onPress: () => setHelp(true) },
            ].map((b) => (
              <PixelButton
                key={b.label}
                label=""
                variant="plain"
                compact
                style={styles.topButton}
                accessibilityLabel={b.label}
                onPress={() => {
                  haptic('tap');
                  b.onPress();
                }}
              >
                <PixelSprite sprite={b.icon} scale={PX} outline={false} colors={{ B: colors.headerIcon ?? colors.heading }} />
              </PixelButton>
            ))}
          </View>
        </PixelFrame>
      </View>

      {/* ---------- painel de check-in ---------- */}
      <BottomSheet heights={heights} header={sheetHeader} onSnap={() => haptic('tap')}>
        {garden.habits.map((h) => (
          <CheckInCard
            key={h.id}
            habit={h}
            today={garden.today}
            onWater={water}
            onReplant={replantHabit}
            onOpen={setOpenId}
          />
        ))}
        <Pressable onPress={() => setAdding(true)} accessibilityRole="button">
          {({ pressed }) => (
            <PixelFrame
              fill={pressed ? colors.surfaceShade : colors.panelHeader}
              border={colors.surfaceShade}
              shadow={0}
              contentStyle={styles.addBtn}
            >
              <PixelText size={16} weight="bold" heading>
                + Plantar novo hábito
              </PixelText>
            </PixelFrame>
          )}
        </Pressable>
      </BottomSheet>

      <AddHabitModal visible={adding} onClose={() => setAdding(false)} onCreate={garden.addHabit} />
      {/* Edição: ao salvar ou fechar, volta para os detalhes do hábito. */}
      <AddHabitModal
        visible={!!editingHabit}
        editing={editingHabit}
        onCreate={garden.addHabit}
        onSave={garden.editHabit}
        onClose={() => {
          setOpenId(editingId);
          setEditingId(null);
        }}
      />
      <HabitDetailModal
        habit={openHabit}
        today={garden.today}
        onClose={() => setOpenId(null)}
        onCheckIn={(d) => openHabit && (d > 0 ? water(openHabit.id) : garden.checkIn(openHabit.id, d))}
        onReplant={() => openHabit && garden.replant(openHabit.id)}
        onEdit={() => {
          setEditingId(openId);
          setOpenId(null);
        }}
        onRemove={() => {
          if (openHabit) garden.removeHabit(openHabit.id);
          setOpenId(null);
        }}
      />
      <HelpModal visible={help} onClose={() => setHelp(false)} onAdvanceDay={garden.advanceDay} onReset={garden.resetAll} />
      <ThemeModal visible={themes} onClose={() => setThemes(false)} />
    </View>
  );
}

const useStyles = makeStyles(() => ({
  // A tela não rola: só o painel de check-in tem rolagem.
  root: { flex: 1, overflow: 'hidden' },
  headerWrap: { position: 'absolute', paddingHorizontal: 14 },
  header: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, paddingHorizontal: 14, gap: 10 },
  logo: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topButtons: { flexDirection: 'row', gap: 8 },
  topButton: { width: 16 * PX },
  sheetHeader: { paddingHorizontal: 20, paddingBottom: 14 },
  sheetTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  addBtn: { alignItems: 'center', paddingVertical: 16 },
}));
