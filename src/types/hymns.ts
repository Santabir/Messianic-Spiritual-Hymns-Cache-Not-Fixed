export type Language = 'nepali' | 'english';

export interface Category {
  id: string;
  name: string;
}

export interface Song {
  id: string;
  categoryId: string;
  language: Language;
  songNumber: number;
  title: string;
  lyrics: string;
  description: string;
  audioUrl?: string;
  subCategory?: string;
}

export interface HymnsData {
  categories: Record<Language, Category[]>;
  songs: Song[];
}