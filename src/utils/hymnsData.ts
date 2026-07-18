import AsyncStorage from '@react-native-async-storage/async-storage';
import hymnsJson from '../data/hymns.json';
import newHymnsJson from '../data/newhymns.json';
import type { Category, HymnsData, Language, Song } from '../types/hymns';

// 1. GitHub Raw URLs (Using your specific repository structure)
const GITHUB_HYMNS_URL = 'https://raw.githubusercontent.com/Santabir/messianic-hymns-app/main/src/data/hymns.json';
const GITHUB_NEW_HYMNS_URL = 'https://raw.githubusercontent.com/Santabir/messianic-hymns-app/main/src/data/newhymns.json';

// Storage Keys
const STORAGE_KEY_HYMNS = '@hymns_data_v1';
const STORAGE_KEY_NEW_HYMNS = '@new_hymns_data_v1';

// 2. Mutable state variables starting with local backups
let currentHymnsData: HymnsData = hymnsJson as HymnsData;
let currentNewHymnsData = newHymnsJson as { songs: Song[] };

// 3. FAST: Instantly load whatever we have saved on the device cache
export const loadCachedHymns = async () => {
  try {
    const cachedHymns = await AsyncStorage.getItem(STORAGE_KEY_HYMNS);
    const cachedNewHymns = await AsyncStorage.getItem(STORAGE_KEY_NEW_HYMNS);

    if (cachedHymns) currentHymnsData = JSON.parse(cachedHymns);
    if (cachedNewHymns) currentNewHymnsData = JSON.parse(cachedNewHymns);
  } catch (error) {
    console.log("Error loading cache", error);
  }
};

// 4. SLOW: Silently check GitHub for newer versions in the background
export const fetchBackgroundUpdates = async () => {
  try {
    // 1. CREATE A TIMESTAMP TO BYPASS ALL CACHES
    const timeStamp = new Date().getTime();

    // 2. ADD ?t=timeStamp TO THE URLS
    const [hymnsResponse, newHymnsResponse] = await Promise.all([
      fetch(`${GITHUB_HYMNS_URL}?t=${timeStamp}`).catch(() => null),
      fetch(`${GITHUB_NEW_HYMNS_URL}?t=${timeStamp}`).catch(() => null)
    ]);

    if (hymnsResponse && hymnsResponse.ok) {
      const freshHymns = await hymnsResponse.json();
      currentHymnsData = freshHymns as HymnsData;
      await AsyncStorage.setItem(STORAGE_KEY_HYMNS, JSON.stringify(freshHymns));
    }

    if (newHymnsResponse && newHymnsResponse.ok) {
      const freshNewHymns = await newHymnsResponse.json();
      currentNewHymnsData = freshNewHymns;
      await AsyncStorage.setItem(STORAGE_KEY_NEW_HYMNS, JSON.stringify(freshNewHymns));
    }

    console.log("Successfully synced latest songbook from GitHub without cache!");

  } catch (error) {
    console.log("User is offline or fetch failed. Using local/cached songs.");
  }
};

// =========================================================================
// YOUR EXISTING FUNCTIONS (Now reading from the dynamic `current` variables)
// =========================================================================

export function getCategories(language: Language): Category[] {
  const baseCategories = currentHymnsData.categories[language] ?? [];
  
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
  // Combine both JSON sources into one master array of songs
  const allSongs = [...currentHymnsData.songs, ...(currentNewHymnsData.songs as Song[])];
  
  return allSongs
    .filter(
      (song) => song.categoryId === categoryId && song.language === language,
    )
    .sort((a, b) => a.songNumber - b.songNumber);
}

export function getSongById(songId: string): Song | undefined {
  // Combine both JSON sources to search for the specific ID
  const allSongs = [...currentHymnsData.songs, ...(currentNewHymnsData.songs as Song[])];
  return allSongs.find((song) => song.id === songId);
}

export function getAllSongs(): Song[] {
  // Returns all songs from both sources combined
  return [...currentHymnsData.songs, ...(currentNewHymnsData.songs as Song[])];
}