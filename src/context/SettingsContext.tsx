import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeType = 'dark' | 'light' | 'vscode' | 'sepia' | 'nord' | 'midnight_rose';
export type LanguageType = 'english' | 'nepali' | null;

interface SettingsContextType {
  fontSize: number;
  setFontSize: (size: number) => void;
  activeTheme: ThemeType;
  setActiveTheme: (theme: ThemeType) => void;
  isSettingsVisible: boolean;
  setSettingsVisible: (visible: boolean) => void;
  globalLanguage: LanguageType;
  setGlobalLanguage: (lang: LanguageType) => void;
  isReady: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState(16);
  const [activeTheme, setActiveThemeState] = useState<ThemeType>('nord');
  const [isSettingsVisible, setSettingsVisible] = useState(false);
  const [globalLanguage, setGlobalLanguageState] = useState<LanguageType>(null);
  const [isReady, setIsReady] = useState(false);

useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('app_theme');
        const savedFontSize = await AsyncStorage.getItem('app_fontSize');
        const savedLanguage = await AsyncStorage.getItem('app_language');

        // Check if they have a saved theme, otherwise default to 'nord'
        if (savedTheme) {
          setActiveThemeState(savedTheme as ThemeType);
        } else {
          setActiveThemeState('nord'); 
        }

        if (savedFontSize) setFontSizeState(parseInt(savedFontSize, 10));
        if (savedLanguage) setGlobalLanguageState(savedLanguage as LanguageType);
      } catch (error) {
        console.error('Failed to load settings', error);
      } finally {
        setIsReady(true);
      }
    };
    loadSettings();
  }, []);

  const setActiveTheme = async (theme: ThemeType) => {
    setActiveThemeState(theme);
    await AsyncStorage.setItem('app_theme', theme);
  };

  const setFontSize = async (size: number) => {
    setFontSizeState(size);
    await AsyncStorage.setItem('app_fontSize', size.toString());
  };

  const setGlobalLanguage = async (lang: LanguageType) => {
    setGlobalLanguageState(lang);
    if (lang) {
      await AsyncStorage.setItem('app_language', lang);
    }
  };

  return (
    <SettingsContext.Provider 
      value={{ 
        fontSize, setFontSize, 
        activeTheme, setActiveTheme,
        isSettingsVisible, setSettingsVisible,
        globalLanguage, setGlobalLanguage,
        isReady
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}