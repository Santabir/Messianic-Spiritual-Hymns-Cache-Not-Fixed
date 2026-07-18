import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useCallback, useState } from 'react';

import CategoryScreen from './src/screens/CategoryScreen';
import LanguageScreen from './src/screens/LanguageScreen';
import LyricsScreen from './src/screens/LyricsScreen';
import SongListScreen from './src/screens/SongListScreen';
import NotificationScreen from './src/screens/NotificationScreen'; 
import { colors } from './src/theme/colors';
import type { RootStackParamList } from './src/types/navigation';
import { SettingsProvider, useSettings } from './src/context/SettingsContext';
import { FavoritesProvider } from './src/context/FavoritesContext';
import { NotificationProvider } from './src/context/NotificationContext'; 
import FavoritesScreen from './src/screens/FavoritesScreen';
import DownloadAllScreen from './src/screens/DownloadAllScreen';
import NotificationDetailScreen from './src/screens/NotificationDetailScreen';
import AboutAppScreen from './src/screens/AboutAppScreen';

// Import the sync function to fetch GitHub updates
import { syncHymns } from './src/utils/hymnsData';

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

function AppNavigator({ onReady }: { onReady: () => void }) {
  const { isReady, globalLanguage } = useSettings();

  useEffect(() => {
    if (isReady) {
      onReady();
    }
  }, [isReady, onReady]);

  if (!isReady) return null;

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName={globalLanguage ? "Category" : "Language"}
        screenOptions={{
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.primaryBackground },
          headerShown: false,
        }}
      >
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="Category" component={CategoryScreen} />
        <Stack.Screen name="SongList" component={SongListScreen} />
        <Stack.Screen name="Notifications" component={NotificationScreen} />
        <Stack.Screen 
          name="Lyrics" 
          component={LyricsScreen} 
          options={({ route }: any) => ({
            animation: route.params?.animation_type || 'slide_from_right',
          })}
        />
        <Stack.Screen name="Favorites" component={FavoritesScreen} />
        <Stack.Screen name="DownloadAll" component={DownloadAllScreen} options={{ headerShown: false }} />
        <Stack.Screen name="NotificationDetail" component={NotificationDetailScreen} />
        <Stack.Screen name="AboutApp" component={AboutAppScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // 1. Start the sync, but DO NOT 'await' it! 
        // This lets it run invisibly in the background.
        syncHymns(); 
        
        // 2. The app immediately moves to this step and opens instantly using existing data.
        await new Promise(resolve => setTimeout(resolve, 600));
      } catch (e) {
        console.warn(e);
      }
    }
    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SettingsProvider>
        <FavoritesProvider>
          <NotificationProvider>
            <StatusBar style="light" />
            <AppNavigator onReady={() => setAppIsReady(true)} />
          </NotificationProvider>
        </FavoritesProvider>
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}