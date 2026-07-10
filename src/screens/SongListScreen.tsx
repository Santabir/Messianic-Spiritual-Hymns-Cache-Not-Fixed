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

  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light':
        return {
          background: '#FFFFFF',
          text: '#000000',
          secondaryText: '#666666',
          divider: '#E0E0E0',
          inputBg: '#F0F0F0',
          placeholder: '#888888',
          cardBorder: '#D0D0D0',
        };
      case 'vscode':
        return {
          background: '#041C32',
          text: '#D4D4D4',
          secondaryText: '#9CDCFE',
          divider: '#0A365C',
          inputBg: '#062846',
          placeholder: '#858585',
          cardBorder: '#0A365C',
        };
      case 'dark':
      default:
        return {
          background: colors.primaryBackground,
          text: colors.primaryText,
          secondaryText: colors.secondaryText,
          divider: colors.divider,
          inputBg: '#1E1E1E',
          placeholder: '#A0A0A0',
          cardBorder: '#333333',
        };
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

  // Group songs by subCategory if we are in the "New Hymns" section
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
    navigation.navigate('Lyrics', {
      language,
      songId: song.id,
      categoryId,
    });
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={[styles.emptyText, { color: currentColors.secondaryText, fontSize: fontSize }]}>
        {searchQuery.length > 0 
          ? "No songs match your search." 
          : "No songs in this category yet."}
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

      <View style={[
        styles.searchContainer, 
        { backgroundColor: currentColors.inputBg, borderColor: currentColors.divider }
      ]}>
        <Ionicons name="search" size={20} color={currentColors.placeholder} />
        <TextInput
          style={[
            styles.searchInput, 
            { color: currentColors.text, fontSize: Math.max(14, fontSize - 2) }
          ]}
          placeholder="Search by title or number..."
          placeholderTextColor={currentColors.placeholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Conditionally render Grouped UI for New Hymns, or Standard FlatList for Legacy */}
      {isNewHymnsCategory ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {groupedSongs.length === 0 ? (
            renderEmptyState()
          ) : (
            groupedSongs.map(([groupName, groupSongs]) => (
              <View 
                key={groupName} 
                style={[styles.groupCard, { borderColor: currentColors.cardBorder }]}
              >
                <Text style={[styles.groupHeader, { color: currentColors.text }]}>
                  {groupName}
                </Text>
                {groupSongs.map((song, index) => {
                  const isLast = index === groupSongs.length - 1;
                  return (
                    <Pressable
                      key={song.id}
                      onPress={() => handleSongPress(song)}
                      style={({ pressed }) => [
                        styles.songRow,
                        { borderBottomColor: isLast ? 'transparent' : currentColors.divider },
                        pressed && styles.songRowPressed,
                      ]}
                    >
                      <Text style={[styles.songNumber, { color: currentColors.secondaryText, fontSize: fontSize }]}>
                        {song.songNumber}
                      </Text>
                      <Text style={[styles.songTitle, { color: currentColors.text, fontSize: fontSize }]}>
                        {song.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ))
          )}
        </ScrollView>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={filteredSongs}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={renderEmptyState}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open song ${item.songNumber}, ${item.title}`}
              onPress={() => handleSongPress(item)}
              style={({ pressed }) => [
                styles.songRow,
                { borderBottomColor: currentColors.divider },
                pressed && styles.songRowPressed,
              ]}
            >
              <Text style={[styles.songNumber, { color: currentColors.secondaryText, fontSize: fontSize }]}>
                {item.songNumber}
              </Text>
              <Text style={[styles.songTitle, { color: currentColors.text, fontSize: fontSize }]}>
                {item.title}
              </Text>
            </Pressable>
          )}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 12,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontWeight: typography.bodyWeight,
  },
  listContent: {
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  songRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 16,
  },
  songRowPressed: {
    opacity: 0.7,
  },
  songNumber: {
    fontWeight: typography.bodyWeight,
    minWidth: 28,
  },
  songTitle: {
    flex: 1,
    fontWeight: typography.bodyWeight,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 48,
  },
  emptyText: {
    fontWeight: typography.bodyWeight,
  },
  groupCard: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  groupHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(150, 150, 150, 0.3)',
  },
});