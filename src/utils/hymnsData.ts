import hymnsJson from '../data/hymns.json';
import newHymnsJson from '../data/newhymns.json';

import type { Category, HymnsData, Language, Song } from '../types/hymns';

const hymnsData = hymnsJson as HymnsData;

export function getCategories(language: Language): Category[] {
  const baseCategories = hymnsData.categories[language] ?? [];
  // Dynamically inject the "New Hymns" category at the bottom
  const newHymnsCategory: Category = {
    id: 'new_hymns',
    name: language === 'nepali' ? 'नयाँ भजनहरू' : 'New Hymns',
  };
  return [...baseCategories, newHymnsCategory];
}

export function getSongsByCategory(
  categoryId: string,
  language: Language,
): Song[] {
  // Combine both JSON files into one master array of songs instantly
  const allSongs = [...hymnsData.songs, ...(newHymnsJson.songs as Song[])];
  
  return allSongs
    .filter(
      (song) => song.categoryId === categoryId && song.language === language,
    )
    .sort((a, b) => a.songNumber - b.songNumber);
}

export function getSongById(songId: string): Song | undefined {
  // Combine both JSON files to search for the specific ID
  const allSongs = [...hymnsData.songs, ...(newHymnsJson.songs as Song[])];
  return allSongs.find((song) => song.id === songId);
}

export function getAllSongs(): Song[] {
  // Returns all songs from both files combined
  return [...hymnsData.songs, ...(newHymnsJson.songs as Song[])];
}