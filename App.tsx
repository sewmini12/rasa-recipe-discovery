import { useEffect } from 'react';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import { Lora_400Regular, Lora_500Medium } from '@expo-google-fonts/lora';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { useAppBootstrap } from './src/hooks/useAppBootstrap';
import { RootNavigator } from './src/navigation';
import { store } from './src/store';

function AppShell() {
  useAppBootstrap();

  return (
    <>
      <StatusBar style="dark" />
      <RootNavigator />
    </>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Lora_400Regular,
    Lora_500Medium,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (fontError) {
      console.warn(
        'Failed to load custom fonts; continuing with system fallback fonts:',
        fontError,
      );
    }
  }, [fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <AppShell />
      </Provider>
    </SafeAreaProvider>
  );
}
