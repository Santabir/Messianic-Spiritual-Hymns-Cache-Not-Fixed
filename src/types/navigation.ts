import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Language } from './hymns';

export type RootStackParamList = {
  Language: undefined;
  Category: { language: Language };
  SongList: {
    language: Language;
    categoryId: string;
    categoryName: string;
  };
  Lyrics: {
    language: Language;
    songId: string;
    categoryId?: string;
    animation_type?: string;
  };
  Favorites: undefined;
  DownloadAll: undefined;
  Notifications: undefined;
  NotificationDetail: any;
  AboutApp: any;
};

export type LanguageScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Language'
>;

export type CategoryScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Category'
>;

export type SongListScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'SongList'
>;

export type LyricsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Lyrics'
>;
