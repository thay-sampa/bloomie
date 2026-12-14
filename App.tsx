import { Jersey10_400Regular } from '@expo-google-fonts/jersey-10';
import { PixelifySans_700Bold, useFonts } from '@expo-google-fonts/pixelify-sans';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PixelSprite } from './src/components/pixel';
import { LOGO, LOGO_COLORS, TULIPA_ADULT } from './src/data/sprites';
import { useGarden } from './src/hooks/useGarden';
import { WitheredModal } from './src/screens/InfoModals';
import { MainScreen } from './src/screens/MainScreen';
import { PX, ThemeProvider } from './src/theme';

// Mantém a tela de abertura nativa até as fontes e a horta carregarem.
SplashScreen.preventAutoHideAsync().catch(() => {});

/** Tela de abertura em pixel art (mesmo visual da abertura nativa). */
function AppSplash() {
  return (
    <View style={styles.splash}>
      <PixelSprite sprite={TULIPA_ADULT} scale={PX + 1} colors={{ P: '#f39ab4', p: '#d7708f', E: '#ffe3ec' }} />
      <PixelSprite sprite={LOGO} scale={PX + 1} colors={LOGO_COLORS} style={{ marginTop: 3 * (PX + 1) }} />
    </View>
  );
}

function Bloomie({ fontsLoaded }: { fontsLoaded: boolean }) {
  const garden = useGarden();
  const ready = fontsLoaded && garden.ready;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return <AppSplash />;
  return (
    <>
      <MainScreen garden={garden} />
      <WitheredModal habits={garden.withered} onClose={garden.dismissWithered} />
    </>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ Jersey10_400Regular, PixelifySans_700Bold });
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Bloomie fontsLoaded={fontsLoaded} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: '#F7F4D5', alignItems: 'center', justifyContent: 'center' },
});
