import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { SeedPacket } from '../components/CheckInCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { ModalFrame } from '../components/ModalFrame';
import { PixelButton, PixelFrame, PixelSprite, PixelText } from '../components/pixel';
import { CUSTOM_PLANTS, PLANTS, PRESETS, Preset } from '../data/plants';
import { NewHabitInput } from '../hooks/useGarden';
import { FONT, makeStyles, useTheme, PX } from '../theme';
import { Habit, PlantType } from '../types';

export type HabitChanges = Pick<NewHabitInput, 'name' | 'goal' | 'unit' | 'plant'>;

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreate: (input: NewHabitInput) => void;
  /** Quando informado, o modal edita este hábito em vez de criar um novo. */
  editing?: Habit | null;
  onSave?: (id: string, changes: HabitChanges) => void;
}

export function AddHabitModal({ visible, onClose, onCreate, editing, onSave }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [preset, setPreset] = useState<Preset>(PRESETS[0]);
  const [name, setName] = useState(PRESETS[0].name);
  const [goal, setGoal] = useState(PRESETS[0].goal);
  const [unit, setUnit] = useState(PRESETS[0].unit);
  const [plant, setPlant] = useState<PlantType>(PRESETS[0].plant);

  const choose = (p: Preset) => {
    setPreset(p);
    setName(p.name);
    setGoal(p.goal);
    setUnit(p.unit);
    setPlant(p.plant);
  };

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      // Edição: começa com os dados atuais do hábito.
      setPreset(PRESETS.find((p) => p.category === editing.category) ?? PRESETS[0]);
      setName(editing.name);
      setGoal(editing.goal);
      setUnit(editing.unit);
      setPlant(editing.plant);
    } else {
      choose(PRESETS[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, editing?.id]);

  const isEdit = !!editing;

  const custom = preset.category === 'personalizado';
  // Mantém a unidade concordando com a meta (ex.: 1 vez / 2 vezes).
  const changeGoal = (delta: number) => {
    const next = Math.min(30, Math.max(1, goal + delta));
    setGoal(next);
    setUnit((u) => agreeUnit(u, next));
  };

  const valid = name.trim().length > 0 && unit.trim().length > 0;

  const submit = () => {
    if (!valid) return;
    if (editing) onSave?.(editing.id, { name: name.trim(), plant, goal, unit: unit.trim() });
    else onCreate({ name: name.trim(), category: preset.category, plant, goal, unit: unit.trim() });
    onClose();
  };

  return (
    <ModalFrame visible={visible} title={isEdit ? 'Editar hábito' : 'Novo hábito'} onClose={onClose}>
      {isEdit ? (
        <View style={styles.typeRow}>
          <CategoryIcon category={preset.category} />
          <PixelText size={14} soft style={{ flex: 1 }}>
            Tipo: {preset.label}. O tipo define a planta e não pode ser trocado.
          </PixelText>
        </View>
      ) : (
        <Label>Que hábito você quer cultivar?</Label>
      )}
      {!isEdit && (
      <View style={styles.grid}>
        {PRESETS.map((p) => {
          const on = preset.category === p.category;
          return (
            <Pressable key={p.category} onPress={() => choose(p)} style={styles.chipWrap}>
              <PixelFrame
                fill={on ? colors.primaryLight : colors.card}
                border={on ? colors.outline : colors.surfaceShade}
                shadow={on ? PX : 0}
                contentStyle={styles.chip}
              >
                <View style={styles.chipIcon}>
                  <CategoryIcon category={p.category} />
                </View>
                <PixelText size={12} weight={on ? 'bold' : 'medium'} center>
                  {p.label}
                </PixelText>
              </PixelFrame>
            </Pressable>
          );
        })}
      </View>
      )}

      <PixelFrame fill={colors.card} shadow={0} contentStyle={styles.preview}>
        <SeedPacket plant={plant} />
        <View style={{ flex: 1 }}>
          <PixelText size={12} soft>
            {isEdit ? 'Planta' : 'Vai nascer como'}
          </PixelText>
          <PixelText size={20} weight="bold">
            {PLANTS[plant].name}
          </PixelText>
          <PixelText size={13} soft style={{ marginTop: 4 }}>
            {preset.why}
          </PixelText>
        </View>
      </PixelFrame>

      {custom && (
        <>
          <Label>Escolha a semente</Label>
          <View style={styles.grid}>
            {CUSTOM_PLANTS.map((p) => {
              const on = plant === p;
              return (
                <Pressable key={p} onPress={() => setPlant(p)} style={styles.chipWrap}>
                  <PixelFrame
                    fill={on ? colors.primaryLight : colors.card}
                    border={on ? colors.outline : colors.surfaceShade}
                    shadow={on ? PX : 0}
                    contentStyle={styles.chip}
                  >
                    <PixelSprite sprite={PLANTS[p].adult} scale={PX} />
                    <PixelText size={12} weight={on ? 'bold' : 'medium'}>
                      {PLANTS[p].name}
                    </PixelText>
                  </PixelFrame>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <View style={{ gap: 8 }}>
        <Label>Nome do hábito</Label>
        <PixelFrame fill={colors.card} shadow={0}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ex.: Caminhar 20 minutos"
            placeholderTextColor={colors.textSoft}
            maxLength={30}
            style={styles.input}
          />
        </PixelFrame>
      </View>

      <View style={{ gap: 8 }}>
        <Label>Meta diária</Label>
        <View style={styles.row}>
          <PixelButton label="−" variant="plain" size={20} compact onPress={() => changeGoal(-1)} style={styles.stepBtn} />
          <PixelText size={24} weight="bold" center style={{ minWidth: 44 }}>
            {goal}
          </PixelText>
          <PixelButton label="+" variant="plain" size={20} compact onPress={() => changeGoal(1)} style={styles.stepBtn} />
          <PixelFrame fill={colors.card} shadow={0} style={{ flex: 1, marginLeft: 10 }}>
            <TextInput
              value={unit}
              onChangeText={setUnit}
              placeholder="unidade"
              placeholderTextColor={colors.textSoft}
              maxLength={12}
              style={[styles.input, { minWidth: 0 }]}
            />
          </PixelFrame>
        </View>
      </View>

      <PixelText size={13} soft>
        {isEdit
          ? 'Mudar a meta não afeta os dias anteriores: a planta continua do mesmo tamanho.'
          : 'Cumpra a meta todos os dias para a planta crescer. Se falhar um dia, ela murcha!'}
      </PixelText>

      <PixelButton label={isEdit ? 'Salvar alterações' : 'Plantar semente'} variant="primary" size={17} onPress={submit} disabled={!valid} />
    </ModalFrame>
  );
}

const UNIT_FORMS: [string, string][] = [
  ['vez', 'vezes'],
  ['copo', 'copos'],
  ['treino', 'treinos'],
  ['porção', 'porções'],
  ['noite', 'noites'],
  ['sessão', 'sessões'],
  ['minuto', 'minutos'],
  ['hora', 'horas'],
  ['página', 'páginas'],
];

/** Troca entre singular e plural das unidades conhecidas conforme a meta. */
function agreeUnit(unit: string, goal: number): string {
  const u = unit.trim().toLowerCase();
  const pair = UNIT_FORMS.find(([one, many]) => u === one || u === many);
  if (!pair) return unit;
  return goal === 1 ? pair[0] : pair[1];
}

function Label({ children }: { children: string }) {
  return (
    <PixelText size={14} weight="bold" heading>
      {children}
    </PixelText>
  );
}

const useStyles = makeStyles((c) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chipWrap: { width: '30%', flexGrow: 1 },
  chip: { alignItems: 'center', gap: 4, paddingVertical: 10 },
  chipIcon: { height: 9 * PX, justifyContent: 'center' },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  input: {
    fontFamily: FONT.medium,
    fontSize: 20,
    color: c.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  stepBtn: { width: 48 },
}));
