import React, { createContext, useState, useContext, ReactNode } from 'react';

type ThemeType = 'dark' | 'light' | 'vscode';

interface SettingsContextType {
  fontSize: number;
  setFontSize: (size: number) => void;
  activeTheme: ThemeType;
  setActiveTheme: (theme: ThemeType) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  // These are the global default values
  const [fontSize, setFontSize] = useState(16);
  const [activeTheme, setActiveTheme] = useState<ThemeType>('dark');

  return (
    <SettingsContext.Provider value={{ fontSize, setFontSize, activeTheme, setActiveTheme }}>
      {children}
    </SettingsContext.Provider>
  );
}

// Custom hook to make it easy to grab these settings in any file
export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}