import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, View } from 'react-native';
import { makeStyles, PX, snap as toGrid, useTheme } from '../theme';
import { ThemedScrollView } from './pixel';

export type Snap = 'collapsed' | 'mid' | 'expanded';

interface Props {
  /** Alturas visíveis do painel em cada posição. */
  heights: Record<Snap, number>;
  header: (snap: Snap) => ReactNode;
  children: ReactNode;
  onSnap?: (snap: Snap) => void;
}

/**
 * Painel inferior arrastável: arraste para cima para fazer o check-in,
 * para baixo para ver a horta. Encaixa em 3 posições com efeito de mola.
 */
export function BottomSheet({ heights, header, children, onSnap }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();

  const sheetH = heights.expanded;
  const points = useMemo(
    () => ({ expanded: 0, mid: sheetH - heights.mid, collapsed: sheetH - heights.collapsed }),
    [sheetH, heights.mid, heights.collapsed],
  );
  const [snap, setSnap] = useState<Snap>('mid');
  const [headerH, setHeaderH] = useState(120);
  const translate = useRef(new Animated.Value(points.mid)).current;
  const current = useRef(points.mid);
  const start = useRef(0);

  const snapTo = (name: Snap) => {
    current.current = points[name];
    setSnap(name);
    onSnap?.(name);
    Animated.spring(translate, { toValue: points[name], damping: 20, stiffness: 180, mass: 0.9, useNativeDriver: true }).start();
  };
  const snapRef = useRef(snapTo);
  snapRef.current = snapTo;

  // Reposiciona se o tamanho da tela mudar.
  useEffect(() => {
    translate.setValue(points[snap]);
    current.current = points[snap];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          translate.stopAnimation();
          start.current = current.current;
        },
        onPanResponderMove: (_, g) => {
          const next = Math.min(points.collapsed + 24, Math.max(-24, start.current + g.dy));
          translate.setValue(next);
        },
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dy) < 5 && Math.abs(g.dx) < 5) {
            // Toque simples: alterna a altura do painel.
            const s = Object.keys(points).find((k) => points[k as Snap] === current.current) as Snap | undefined;
            snapRef.current(s === 'collapsed' ? 'mid' : s === 'mid' ? 'expanded' : 'collapsed');
            return;
          }
          const projected = start.current + g.dy + g.vy * 160;
          const order: Snap[] = ['expanded', 'mid', 'collapsed'];
          const nearest = order.reduce((best, s) =>
            Math.abs(points[s] - projected) < Math.abs(points[best] - projected) ? s : best,
          );
          snapRef.current(nearest);
        },
        onPanResponderTerminate: () => snapRef.current(snap),
      }),
    [points, translate, snap],
  );

  const lines = Math.ceil(sheetH / (9 * PX));

  return (
    <View style={styles.dock} pointerEvents="box-none">
      <Animated.View style={[styles.sheet, { height: sheetH, transform: [{ translateY: translate }] }]}>
        {/* moldura com cantos superiores arredondados em pixel */}
        <View style={[styles.layer, { left: 2 * PX, right: 2 * PX, top: 0, backgroundColor: colors.outline }]} />
        <View style={[styles.layer, { left: PX, right: PX, top: PX, backgroundColor: colors.outline }]} />
        <View style={[styles.layer, { left: 0, right: 0, top: 2 * PX, backgroundColor: colors.outline }]} />
        <View style={[styles.layer, { left: 3 * PX, right: 3 * PX, top: PX, backgroundColor: colors.panel }]} />
        <View style={[styles.layer, { left: 2 * PX, right: 2 * PX, top: 2 * PX, backgroundColor: colors.panel }]} />
        <View style={[styles.layer, { left: PX, right: PX, top: 3 * PX, backgroundColor: colors.panel }]} />

        {/* faixa do cabeçalho + linhas de caderno no fundo */}
        <View style={[styles.headerBand, { height: toGrid(headerH), backgroundColor: colors.panelHeader }]}>
          <View style={[styles.bandEdge, { backgroundColor: colors.panelLine }]} />
        </View>
        <View style={[styles.lines, { top: toGrid(headerH) + 4 * PX }]} pointerEvents="none">
          {Array.from({ length: lines }, (_, i) => (
            <View key={i} style={[styles.line, { backgroundColor: colors.panelLine }]} />
          ))}
        </View>

        <View
          {...pan.panHandlers}
          onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}
          style={styles.grab}
          accessibilityLabel="Arraste para expandir ou recolher o painel"
        >
          <View style={styles.handleArea}>
            <View style={styles.handle}>
              <View style={styles.handleShine} />
            </View>
          </View>
          {header(snap)}
        </View>
        {/* A lista rola apenas dentro da parte visível do painel. */}
        <ThemedScrollView
          id="sheet"
          style={{ height: Math.max(0, heights[snap] - headerH - 10), flexGrow: 0 }}
          contentContainerStyle={styles.content}
        >
          {children}
        </ThemedScrollView>
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 600, paddingTop: 6 },
  layer: { position: 'absolute', bottom: 0 },
  headerBand: { position: 'absolute', left: PX, right: PX, top: 3 * PX },
  bandEdge: { position: 'absolute', left: 0, right: 0, bottom: 0, height: PX },
  lines: { position: 'absolute', left: PX, right: PX, bottom: 0, gap: 8 * PX, overflow: 'hidden' },
  line: { height: PX },
  grab: { userSelect: 'none' } as object,
  handleArea: { alignItems: 'center', paddingTop: 10, paddingBottom: 6 },
  handle: { width: 16 * PX, height: 3 * PX, backgroundColor: c.outline, padding: PX },
  handleShine: { flex: 1, backgroundColor: c.primary },
  content: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 32, gap: 14 },
}));
