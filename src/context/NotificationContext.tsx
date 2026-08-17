import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase'; // Ensure this points to your Firebase config
import { useSettings } from './SettingsContext';

export interface AppNotification {
  id: string;
  type: string;
  language?: string; 
  title: string;
  message: string;
  details?: string;
  date: string;
  targetCategoryId?: string;
  targetSongId?: string;
}

interface NotificationContextType {
  activeNotifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  isSongNew: (songId: string) => boolean;
  markSongAsViewed: (songId: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { globalLanguage } = useSettings(); 
  const [readNotifs, setReadNotifs] = useState<string[]>([]);
  const [viewedSongs, setViewedSongs] = useState<string[]>([]);
  const [activeNotifications, setActiveNotifications] = useState<AppNotification[]>([]);

  // 1. Load local memory for read/viewed states
  useEffect(() => {
    const loadStorage = async () => {
      try {
        const savedRead = await AsyncStorage.getItem('app_read_notifs');
        const savedViewed = await AsyncStorage.getItem('app_viewed_songs');
        if (savedRead) setReadNotifs(JSON.parse(savedRead));
        if (savedViewed) setViewedSongs(JSON.parse(savedViewed));
      } catch (e) { 
        console.error(e); 
      }
    };
    loadStorage();
  }, []);

  // 2. Fetch notifications from Firebase and filter out old ones
  useEffect(() => {
    const fetchAndFilterNotifications = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'notifications'));
        const allNotifs = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as AppNotification[];

        const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
        const now = Date.now();
        const currentLang = globalLanguage || 'english';
        
        const valid = allNotifs.filter(n => {
          const notifTime = new Date(n.date).getTime();
          const isRecent = (now - notifTime) < SEVEN_DAYS_MS;
          const isLanguageMatch = !n.language || n.language === 'both' || n.language === currentLang;
          
          return isRecent && isLanguageMatch;
        });
        
        setActiveNotifications(valid);
      } catch (error) {
        console.error("Error fetching notifications from Firebase:", error);
      }
    };

    fetchAndFilterNotifications();
  }, [globalLanguage]);

  const unreadCount = activeNotifications.filter(n => !readNotifs.includes(n.id)).length;

  const markAsRead = async (id: string) => {
    if (readNotifs.includes(id)) return;
    const updated = [...readNotifs, id];
    setReadNotifs(updated);
    await AsyncStorage.setItem('app_read_notifs', JSON.stringify(updated));
  };

  const isSongNew = (songId: string) => {
    const hasActiveNotif = activeNotifications.some(n => n.targetSongId?.trim() === songId.trim());
    return hasActiveNotif && !viewedSongs.includes(songId);
  };

  const markSongAsViewed = async (songId: string) => {
    if (viewedSongs.includes(songId)) return;
    const updated = [...viewedSongs, songId];
    setViewedSongs(updated);
    await AsyncStorage.setItem('app_viewed_songs', JSON.stringify(updated));
  };

  return (
    <NotificationContext.Provider value={{ activeNotifications, unreadCount, markAsRead, isSongNew, markSongAsViewed }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
};