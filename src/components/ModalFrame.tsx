import { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { makeStyles, useTheme, PX } from '../theme';
import { PixelFrame, PixelText, ThemedScrollView } from './pixel';

interface Props {
  visible: boolean;
  title: string;
  /** Ícone opcional (pixel art) ao lado do título. */
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Cor da faixa do título (padrão: cor principal do tema). */
  accent?: string;
}

export function ModalFrame({ visible, title, onClose, children, accent, icon }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fechar" />
        <PixelFrame fill={colors.surface} shadow={PX * 2} style={styles.panel} contentStyle={{ flexShrink: 1 }}>
          <View style={styles.header}>
            {icon ?? <View style={[styles.dot, { backgroundColor: accent ?? colors.primary }]} />}
            <PixelText size={19} weight="bold" heading style={{ flex: 1 }} numberOfLines={1}>
              {title}
            </PixelText>
            <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Fechar">
              {({ pressed }) => (
                <PixelFrame fill={pressed ? colors.surfaceDark : colors.card} shadow={0} contentStyle={styles.close}>
                  <PixelText size={14} weight="bold">
                    X
                  </PixelText>
                </PixelFrame>
              )}
            </Pressable>
          </View>
          <View style={styles.divider} />
          <ThemedScrollView id="modal" contentContainerStyle={styles.content}>
            {children}
          </ThemedScrollView>
        </PixelFrame>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = makeStyles((c) => ({
  backdrop: { flex: 1, backgroundColor: c.backdrop, justifyContent: 'center', padding: 18 },
  panel: { maxHeight: '88%', width: '100%', maxWidth: 480, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 12 },
  dot: { width: 3 * PX, height: 3 * PX },
  close: { width: 10 * PX, height: 10 * PX, alignItems: 'center', justifyContent: 'center' },
  divider: { height: PX, marginHorizontal: 18, backgroundColor: c.surfaceShade },
  content: { padding: 18, paddingTop: 16, gap: 16 },
}));
