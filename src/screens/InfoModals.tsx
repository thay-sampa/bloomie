import { useState } from 'react';
import { View } from 'react-native';
import { ModalFrame } from '../components/ModalFrame';
import { PixelButton, PixelFrame, PixelSprite, PixelText } from '../components/pixel';
import { PLANTS, PRESETS, STAGE_DAYS } from '../data/plants';
import { CategoryIcon } from '../components/CategoryIcon';
import { DEAD, SEED, SPROUT } from '../data/sprites';
import { makeStyles, SCENE, useTheme, PX } from '../theme';
import { Habit } from '../types';

export function WitheredModal({ habits, onClose }: { habits: Habit[]; onClose: () => void }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <ModalFrame visible={habits.length > 0} title="Oh não..." onClose={onClose} accent={colors.accent}>
      <View style={{ alignItems: 'center' }}>
        <PixelSprite sprite={DEAD} scale={PX} />
      </View>
      <PixelText size={15} center>
        {habits.length === 1 ? 'Uma planta murchou' : `${habits.length} plantas murcharam`} porque a meta do dia não foi
        cumprida:
      </PixelText>
      <View style={{ gap: 10 }}>
        {habits.map((h) => (
          <PixelFrame key={h.id} fill={colors.card} shadow={0} contentStyle={styles.item}>
            <View style={styles.iconRow}>
              <CategoryIcon category={h.category} />
              <PixelText size={15} weight="bold" style={{ flex: 1 }}>
                {h.name}
              </PixelText>
            </View>
            <PixelText size={13} soft>
              {PLANTS[h.plant].name}
            </PixelText>
          </PixelFrame>
        ))}
      </View>
      <PixelText size={14} soft center>
        Toque em "Replantar" no painel de check-in para começar de novo. Você consegue!
      </PixelText>
      <PixelButton label="Entendi" variant="primary" onPress={onClose} />
    </ModalFrame>
  );
}

interface HelpProps {
  visible: boolean;
  onClose: () => void;
  onAdvanceDay: () => void;
  onReset: () => void;
}

export function HelpModal({ visible, onClose, onAdvanceDay, onReset }: HelpProps) {
  const styles = useStyles();
  const [confirmReset, setConfirmReset] = useState(false);
  const stages = [SEED, SPROUT, PLANTS.girassol.young, PLANTS.girassol.adult];

  return (
    <ModalFrame visible={visible} title="Como funciona" onClose={onClose}>
      <PixelText size={15}>
        Cada hábito saudável vira uma planta na sua horta. Arraste o painel para cima e regue (+1) até completar a meta do dia.
      </PixelText>

      <View style={styles.stages}>
        {stages.map((s, i) => (
          <View key={i} style={{ alignItems: 'center', gap: 6 }}>
            <PixelFrame fill="#e5f1df" shadow={0} contentStyle={styles.stageBed}>
              <PixelSprite sprite={s} scale={PX} />
            </PixelFrame>
            <PixelText size={12} weight="bold">
              {i === 0 ? 'Plantio' : `${STAGE_DAYS[i]} ${STAGE_DAYS[i] === 1 ? 'dia' : 'dias'}`}
            </PixelText>
          </View>
        ))}
      </View>

      <PixelText size={15}>
        A planta cresce a cada dia de meta cumprida. Se um dia passar sem completar a meta, ela murcha e precisa ser
        replantada.
      </PixelText>

      <PixelText size={14} weight="bold" heading>
        Cada hábito, uma planta
      </PixelText>
      <View style={{ gap: 12 }}>
        {PRESETS.filter((p) => p.category !== 'personalizado').map((p) => (
          <View key={p.category} style={styles.plantRow}>
            <PixelSprite sprite={PLANTS[p.plant].adult} scale={PX} />
            <View style={{ flex: 1 }}>
              <View style={styles.iconRow}>
                <CategoryIcon category={p.category} />
                <PixelText size={14} weight="bold" style={{ flex: 1 }}>
                  {p.label}: {PLANTS[p.plant].name}
                </PixelText>
              </View>
              <PixelText size={13} soft>
                {p.why}
              </PixelText>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      <PixelText size={14} weight="bold" heading>
        Modo demonstração
      </PixelText>
      <PixelText size={13} soft>
        Avança o calendário para mostrar as plantas crescendo (ou murchando) sem esperar.
      </PixelText>
      <PixelButton label="Avançar 1 dia" variant="secondary" size={15} onPress={onAdvanceDay} />
      <PixelButton
        label={confirmReset ? 'Confirmar: apagar tudo' : 'Recomeçar horta'}
        variant={confirmReset ? 'accent' : 'plain'}
        size={14}
        onPress={() => {
          if (!confirmReset) return setConfirmReset(true);
          setConfirmReset(false);
          onReset();
          onClose();
        }}
      />
    </ModalFrame>
  );
}

const useStyles = makeStyles((c) => ({
  item: { paddingVertical: 10, paddingHorizontal: 12 },
  stages: { flexDirection: 'row', justifyContent: 'space-between' },
  stageBed: { padding: PX, borderBottomWidth: 2 * PX, borderBottomColor: SCENE.soil },
  plantRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  divider: { height: PX, backgroundColor: c.surfaceShade },
}));
