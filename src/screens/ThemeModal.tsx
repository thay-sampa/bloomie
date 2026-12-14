import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { haptic } from '../components/CheckInCard';
import { ModalFrame } from '../components/ModalFrame';
import { PixelFrame, PixelSprite, PixelText } from '../components/pixel';
import { FLOWER, Sprite, TREE } from '../data/sprites';
import { buildColors, FONT, makeStyles, PALETTES, useTheme, PX } from '../theme';

const CHECK: Sprite = ['......EE', '.....EE.', 'EE..EE..', '.EEEE...', '..EE....'];

export function ThemeModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors, setTheme } = useTheme();
  // Marca o tema escolhido imediatamente, antes de o app terminar de recolorir.
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked ?? colors.id;
  const styles = useStyles();

  return (
    <ModalFrame visible={visible} title="Temas" onClose={onClose}>
      <PixelText size={14} soft>
        Cada tema muda as cores do app e da sua fazendinha. A luz do cenário ainda acompanha a hora do dia.
      </PixelText>

      <View style={{ gap: 14 }}>
        {PALETTES.map((p) => {
          const c = buildColors(p);
          const on = selected === p.id;
          return (
            <Pressable
              key={p.id}
              onPress={() => {
                haptic('tap');
                setPicked(p.id);
                setTheme(p.id);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`Tema ${p.name}`}
            >
              {({ pressed }) => (
                <PixelFrame
                  fill={c.surface}
                  border={on ? colors.text : c.outline}
                                    shadow={pressed ? 0 : PX}
                  shadowColor={c.shadow}
                  style={{ marginTop: pressed ? PX : 0 }}
                  contentStyle={styles.option}
                >
                  <View style={styles.head}>
                    <View style={{ flex: 1 }}>
                      <PixelText size={17} weight="bold" color={c.heading}>
                        {p.name}
                      </PixelText>
                      <PixelText size={12} color={c.textSoft}>
                        {p.description}
                      </PixelText>
                    </View>
                    {on && (
                      <PixelFrame fill={c.primary} border={c.outline} shadow={0} contentStyle={styles.check}>
                        <PixelSprite sprite={CHECK} scale={PX} outline={false} colors={{ E: c.onColor }} />
                      </PixelFrame>
                    )}
                  </View>

                  {/* prévia: cores + mini cartão + botão */}
                  <View style={styles.preview}>
                    <View style={[styles.land, { backgroundColor: c.scene.grass, borderColor: c.outline }]}>
                      <View style={[styles.landPath, { backgroundColor: c.scene.path }]} />
                      <PixelSprite sprite={TREE} scale={PX} colors={c.scene.tree} style={{ position: 'absolute', left: 0, top: 0 }} />
                      <PixelSprite sprite={FLOWER} scale={PX} colors={{ X: c.scene.flowers[1] }} style={{ position: 'absolute', right: PX, top: PX }} />
                    </View>
                    <View style={styles.swatches}>
                      {[c.primary, c.secondary, c.accent, c.heading].map((s, i) => (
                        <View key={i} style={[styles.swatch, { backgroundColor: s, borderColor: c.outline }]} />
                      ))}
                    </View>
                    <PixelFrame fill={c.card} border={c.outline} shadowColor={c.shadow} shadow={PX} style={{ flex: 1 }} contentStyle={styles.mini}>
                      <View style={[styles.bar, { backgroundColor: c.track }]}>
                        <View style={[styles.barFill, { backgroundColor: c.water }]} />
                      </View>
                      <PixelFrame fill={c.secondary} border={c.outline} shadow={0} contentStyle={styles.miniBtn}>
                        <PixelText size={11} weight="bold" color={c.mode === 'dark' ? c.onColor : c.card} style={{ fontFamily: FONT.bold }}>
                          +1
                        </PixelText>
                      </PixelFrame>
                    </PixelFrame>
                  </View>
                </PixelFrame>
              )}
            </Pressable>
          );
        })}
      </View>
    </ModalFrame>
  );
}

const useStyles = makeStyles(() => ({
  option: { padding: 14, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  check: { width: 10 * PX, height: 10 * PX, alignItems: 'center', justifyContent: 'center', padding: 0 },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  swatches: { flexDirection: 'row', gap: 4 },
  land: { width: 18 * PX, height: 12 * PX, borderWidth: PX, overflow: 'hidden' },
  landPath: { position: 'absolute', left: 0, right: 0, bottom: PX, height: 2 * PX },
  swatch: { width: 6 * PX, height: 6 * PX, borderWidth: PX },
  mini: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 8 },
  bar: { flex: 1, height: 3 * PX },
  barFill: { width: '60%', height: '100%' },
  miniBtn: { paddingVertical: 2, paddingHorizontal: 8 },
}));
