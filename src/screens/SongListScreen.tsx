import { useState, useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';
import { useNotifications } from '../context/NotificationContext';
import ScreenHeader from '../components/ScreenHeader';
import { colors, typography } from '../theme/colors';
import type { Song } from '../types/hymns';
import type { SongListScreenProps } from '../types/navigation';
import { getSongsByCategory } from '../utils/hymnsData';

export default function SongListScreen({ navigation, route }: SongListScreenProps) {
  const { language, categoryId, categoryName } = route.params;
  const songs = getSongsByCategory(categoryId, language);

  const [searchQuery, setSearchQuery] = useState('');
  const { fontSize, activeTheme } = useSettings();
  const { isSongNew, markSongAsViewed } = useNotifications();

  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light':
        return { background: '#FFFFFF', text: '#000000', secondaryText: '#666666', divider: '#E0E0E0', inputBg: '#F0F0F0', placeholder: '#888888', cardBorder: '#D0D0D0' };
      case 'vscode':
        return { background: '#041C32', text: '#D4D4D4', secondaryText: '#9CDCFE', divider: '#0A365C', inputBg: '#062846', placeholder: '#858585', cardBorder: '#0A365C' };
      case 'sepia':
        return { background: '#F4ECD8', text: '#433422', secondaryText: '#7A6348', divider: '#EAE0C8', inputBg: '#EAE0C8', placeholder: '#A6957B', cardBorder: '#D3C4A9' };
      case 'nord':
        return { background: '#2E3440', text: '#ECEFF4', secondaryText: '#D8DEE9', divider: '#434C5E', inputBg: '#3B4252', placeholder: '#81A1C1', cardBorder: '#434C5E' };
      case 'midnight_rose':
        return { background: '#2B1A20', text: '#F0DDE2', secondaryText: '#A68A92', divider: '#4A2F39', inputBg: '#3A252C', placeholder: '#826A6F', cardBorder: '#4A2F39' };
      case 'dark':
      default:
        return { background: colors.primaryBackground, text: colors.primaryText, secondaryText: colors.secondaryText, divider: colors.divider, inputBg: '#1E1E1E', placeholder: '#A0A0A0', cardBorder: '#333333' };
    }
  };

  const currentColors = getThemeColors();
  const isNewHymnsCategory = categoryId === 'new_hymns';

  const filteredSongs = songs.filter((song) => {
    const query = searchQuery.toLowerCase();
    return (
      song.title.toLowerCase().includes(query) ||
      song.songNumber.toString().includes(query)
    );
  });

  const groupedSongs = useMemo(() => {
    if (!isNewHymnsCategory) return [];
    const groups = filteredSongs.reduce((acc, song) => {
      const groupName = song.subCategory || 'Other';
      if (!acc[groupName]) acc[groupName] = [];
      acc[groupName].push(song);
      return acc;
    }, {} as Record<string, Song[]>);
    return Object.entries(groups);
  }, [filteredSongs, isNewHymnsCategory]);

  const handleSongPress = (song: Song) => {
    markSongAsViewed(song.id);
    navigation.navigate('Lyrics', {
      language,
      songId: song.id,
      categoryId,
    });
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={[styles.emptyText, { color: currentColors.secondaryText, fontSize: fontSize }]}>
        {searchQuery.length > 0 ? "No songs match your search." : "No songs in this category yet."}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <ScreenHeader
        showHomeButton
        title={categoryName}
        onHomePress={() => navigation.navigate('Category', { language })}
      />

      <View style={[styles.searchContainer, { backgroundColor: currentColors.inputBg, borderColor: currentColors.divider }]}>
        <Ionicons name="search" size={20} color={currentColors.placeholder} />
        <TextInput
          style={[styles.searchInput, { color: currentColors.text, fontSize: Math.max(14, fontSize - 2) }]}
          placeholder="Search by title or number..."
          placeholderTextColor={currentColors.placeholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      {isNewHymnsCategory ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {groupedSongs.length === 0 ? renderEmptyState() : groupedSongs.map(([groupName, groupSongs]) => (
            <View key={groupName} style={[styles.groupCard, { borderColor: currentColors.cardBorder }]}>
              <Text style={[styles.groupHeader, { color: currentColors.text }]}>{groupName}</Text>
              {groupSongs.map((song, index) => (
                <Pressable key={song.id} onPress={() => handleSongPress(song)} style={({ pressed }) => [styles.songRow, { borderBottomColor: index === groupSongs.length - 1 ? 'transparent' : currentColors.divider }, pressed && styles.songRowPressed]}>
                  <Text style={[styles.songNumber, { color: currentColors.secondaryText, fontSize: fontSize }]}>{song.songNumber}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <Text style={[styles.songTitle, { color: currentColors.text, fontSize: fontSize }]}>{song.title}</Text>
                    {isSongNew(song.id) && <View style={styles.neonBadge}><Text style={styles.neonText}>NEW</Text></View>}
                  </View>
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={filteredSongs}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={renderEmptyState}
          renderItem={({ item }) => (
            <Pressable onPress={() => handleSongPress(item)} style={({ pressed }) => [styles.songRow, { borderBottomColor: currentColors.divider }, pressed && styles.songRowPressed]}>
              <Text style={[styles.songNumber, { color: currentColors.secondaryText, fontSize: fontSize }]}>{item.songNumber}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Text style={[styles.songTitle, { color: currentColors.text, fontSize: fontSize }]}>{item.title}</Text>
                {isSongNew(item.id) && <View style={styles.neonBadge}><Text style={styles.neonText}>NEW</Text></View>}
              </View>
            </Pressable>
          )}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 16, paddingHorizontal: 12, height: 48, borderRadius: 8, borderWidth: 1 },
  searchInput: { flex: 1, marginLeft: 8, fontWeight: typography.bodyWeight },
  listContent: { paddingBottom: 24, paddingHorizontal: 20 },
  songRow: { borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: 16, paddingVertical: 16 },
  songRowPressed: { opacity: 0.7 },
  songNumber: { fontWeight: typography.bodyWeight, minWidth: 28 },
  songTitle: { fontWeight: typography.bodyWeight },
  emptyState: { alignItems: 'center', paddingTop: 48 },
  emptyText: { fontWeight: typography.bodyWeight },
  groupCard: { borderWidth: 1, borderRadius: 8, marginBottom: 20, paddingHorizontal: 16, paddingBottom: 4 },
  groupHeader: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(150, 150, 150, 0.3)' },

neonBadge: {
    backgroundColor: 'rgba(255, 0, 0, 0.08)', // Faint red background
    borderWidth: 1.5, // Slightly thicker border
    borderColor: '#E60000', // Dark neon red border
    borderRadius: 6,
    paddingHorizontal: 8, // Increased padding
    paddingVertical: 3, // Increased padding
    marginLeft: 12,
    shadowColor: '#FF0000', // Bright red glow
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8, // Wider glow spread
    elevation: 5,
  },
  
  neonText: {
    color: '#E60000', // Dark neon red text
    fontSize: 12, // Increased text size (was 10)
    fontWeight: '900', // Extra bold
    textShadowColor: '#FF0000', // Red text glow
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});