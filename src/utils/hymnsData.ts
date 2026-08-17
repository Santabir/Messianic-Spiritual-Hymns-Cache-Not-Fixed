import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase'; // Ensure this path points to your new config
import type { Category, HymnsData, Language, Song } from '../types/hymns';

// Fallback local data so the app never crashes if opened offline for the very first time
import hymnsJson from '../data/hymns.json';
import newHymnsJson from '../data/newhymns.json';

// We now only need one storage key because Firebase combined all our songs!
const STORAGE_KEY_HYMNS = '@hymns_data_v2'; 

// Initialize with our local JSONs combined so the app is instantly usable
let currentHymnsData: HymnsData = {
  categories: hymnsJson.categories,
  songs: [...hymnsJson.songs, ...newHymnsJson.songs] as Song[]
};

// 1. FAST: Instantly load whatever we have saved on the device cache
export const loadCachedHymns = async () => {
  try {
    const cachedHymns = await AsyncStorage.getItem(STORAGE_KEY_HYMNS);

    if (cachedHymns) {
      currentHymnsData = JSON.parse(cachedHymns);
      console.log("✅ FAST CACHE LOADED: Total songs in memory:", currentHymnsData.songs?.length);
    } else {
      console.log("⚠️ No cache found. Using local JSON fallback until Firebase downloads...");
    }
  } catch (error) {
    console.log("❌ Error loading cache", error);
  }
};

// 2. SLOW: Silently check Firebase for newer versions in the background
export const fetchBackgroundUpdates = async () => {
  try {
    console.log("⬇️ Fetching latest updates from Firebase...");

    // Fetch Categories from the metadata document
    const categoryDoc = await getDoc(doc(db, 'metadata', 'hymns_categories'));
    const categories = categoryDoc.exists() ? categoryDoc.data().categories : hymnsJson.categories;

    // Fetch all Songs (both regular and new hymns) from the songs collection
    const songsSnapshot = await getDocs(collection(db, 'songs'));
    const allSongs = songsSnapshot.docs.map(doc => doc.data() as Song);

    // Assemble the data
    const firebaseHymnsData: HymnsData = {
      categories: categories,
      songs: allSongs
    };

    // Update the live app memory
    currentHymnsData = firebaseHymnsData;

    // Save silently to the phone's local storage for the next time
    await AsyncStorage.setItem(STORAGE_KEY_HYMNS, JSON.stringify(firebaseHymnsData));
    
    console.log("🔥 SUCCESS! Database perfectly synced with Firebase!");

  } catch (error) {
    console.log("⚠️ User is offline or fetch failed. Using local/cached songs.");
  }
};

// =========================================================================
// YOUR EXISTING GETTER FUNCTIONS (Now drastically simplified)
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
  // We no longer need to combine arrays here because Firebase already did it!
  return currentHymnsData.songs
    .filter(
      (song) => song.categoryId === categoryId && song.language === language,
    )
    .sort((a, b) => a.songNumber - b.songNumber);
}

export function getSongById(songId: string): Song | undefined {
  return currentHymnsData.songs.find((song) => song.id === songId);
}

export function getAllSongs(): Song[] {
  return currentHymnsData.songs;
}