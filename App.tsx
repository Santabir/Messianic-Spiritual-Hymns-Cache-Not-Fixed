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

// Import the new dual-sync functions
import { loadCachedHymns, fetchBackgroundUpdates } from './src/utils/hymnsData';

// 👇 1. IMPORT THE MIGRATION FUNCTION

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
  const [cacheLoaded, setCacheLoaded] = useState(false); 

  useEffect(() => {
    async function prepare() {
      try {
        // 1. AWAIT the local storage so the screen instantly draws the cached songs
        await loadCachedHymns();

        // 2. DO NOT await the GitHub download so it stays invisible in the background
        fetchBackgroundUpdates();
        
        
        
        // 3. Keep the slight delay for a smooth UI transition
        await new Promise(resolve => setTimeout(resolve, 600));
      } catch (e) {
        console.warn(e);
      } finally {
        setCacheLoaded(true); 
      }
    }
    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!cacheLoaded) {
    return null; 
  }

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