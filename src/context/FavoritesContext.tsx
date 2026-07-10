import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface FavoritesContextType {
  favorites: string[];
  toggleFavorite: (songId: string) => void;
  isFavorite: (songId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem('saved_hymns');
      if (stored) setFavorites(JSON.parse(stored));
    } catch (e) {
      console.error('Failed to load favorites', e);
    }
  };

  const toggleFavorite = async (songId: string) => {
    try {
      let updatedList = [...favorites];
      if (updatedList.includes(songId)) {
        updatedList = updatedList.filter(id => id !== songId); // Remove if already saved
      } else {
        updatedList.push(songId); // Add if not saved
      }
      setFavorites(updatedList);
      await AsyncStorage.setItem('saved_hymns', JSON.stringify(updatedList));
    } catch (e) {
      console.error('Failed to save favorite', e);
    }
  };

  const isFavorite = (songId: string) => favorites.includes(songId);

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used within a FavoritesProvider');
  return context;
};