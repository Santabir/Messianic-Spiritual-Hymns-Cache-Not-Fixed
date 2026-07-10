import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
// 1. Import Splash Screen and React Hooks
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useCallback, useState } from 'react';

import CategoryScreen from './src/screens/CategoryScreen';
import LanguageScreen from './src/screens/LanguageScreen';
import LyricsScreen from './src/screens/LyricsScreen';
import SongListScreen from './src/screens/SongListScreen';
import { colors } from './src/theme/colors';
import type { RootStackParamList } from './src/types/navigation';
// Import the providers
import { SettingsProvider } from './src/context/SettingsContext';
import { FavoritesProvider } from './src/context/FavoritesContext';
import FavoritesScreen from './src/screens/FavoritesScreen';

// 2. Keep the splash screen visible while we wait
SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.primaryBackground,
    card: colors.primaryBackground,
    text: colors.primaryText,
    border: colors.divider,
    primary: colors.accent,
  },
};

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  // 3. Set the 4-second timer
  useEffect(() => {
    async function prepare() {
      try {
        // Wait for exactly 4 seconds (600 milliseconds)
        await new Promise(resolve => setTimeout(resolve, 600));
      } catch (e) {
        console.warn(e);
      } finally {
        // Tell the application it is ready to render
        setAppIsReady(true);
      }
    }
    prepare();
  }, []);

  // 4. Hide the splash screen once the app has rendered
  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null; // Don't render anything until the timer is done
  }

  return (
    // 5. Attach the layout function to the Root View
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SettingsProvider>
        <FavoritesProvider>
          <StatusBar style="light" />
          <NavigationContainer theme={navigationTheme}>
            <Stack.Navigator
              initialRouteName="Language"
              screenOptions={{
                animation: 'slide_from_right',
                contentStyle: { backgroundColor: colors.primaryBackground },
                headerShown: false,
              }}
            >
              <Stack.Screen name="Language" component={LanguageScreen} />
              <Stack.Screen name="Category" component={CategoryScreen} />
              <Stack.Screen name="SongList" component={SongListScreen} />
              <Stack.Screen name="Lyrics" component={LyricsScreen} />
              {/* Added the new Favorites Screen here */}
              <Stack.Screen name="Favorites" component={FavoritesScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </FavoritesProvider>
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}