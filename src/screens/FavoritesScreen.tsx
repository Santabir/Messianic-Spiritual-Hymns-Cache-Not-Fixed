import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';
import { useFavorites } from '../context/FavoritesContext';
import ScreenHeader from '../components/ScreenHeader';
import { colors, typography } from '../theme/colors';
import { getSongById } from '../utils/hymnsData';
import type { Song } from '../types/hymns';

export default function FavoritesScreen({ navigation }: any) {
  const { fontSize, activeTheme, globalLanguage } = useSettings();
  const { favorites } = useFavorites();

  const favoriteSongs = favorites
    .map(id => getSongById(id))
    .filter(Boolean)
    .filter((song: any) => song.language === (globalLanguage || 'english')) as Song[];

  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light': return { background: '#FFFFFF', text: '#000000', secondaryText: '#666666', divider: '#E0E0E0' };
      case 'vscode': return { background: '#041C32', text: '#D4D4D4', secondaryText: '#9CDCFE', divider: '#0A365C' };
      case 'sepia': return { background: '#F4ECD8', text: '#433422', secondaryText: '#7A6348', divider: '#EAE0C8' };
      case 'nord': return { background: '#2E3440', text: '#ECEFF4', secondaryText: '#D8DEE9', divider: '#3B4252' };
      case 'midnight_rose': return { background: '#2B1A20', text: '#F0DDE2', secondaryText: '#A68A92', divider: '#3A252C' };
      case 'dark':
      default: return { background: colors.primaryBackground, text: colors.primaryText, secondaryText: colors.secondaryText, divider: colors.divider };
    }
  };

  const currentColors = getThemeColors();

  const handleSongPress = (song: any) => {
    navigation.navigate('Lyrics', {
      language: globalLanguage || 'english', 
      songId: song.id,
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <ScreenHeader title="Favorite Hymns" />
      <FlatList
        contentContainerStyle={styles.listContent}
        data={favoriteSongs}
        keyExtractor={(item: any) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: currentColors.secondaryText, fontSize: fontSize }]}>
              No favorite hymns saved for this language.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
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
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { paddingBottom: 24, paddingHorizontal: 20 },
  songRow: { borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: 16, paddingVertical: 16 },
  songRowPressed: { opacity: 0.7 },
  songNumber: { fontWeight: typography.bodyWeight, minWidth: 28 },
  songTitle: { flex: 1, fontWeight: typography.bodyWeight },
  emptyState: { alignItems: 'center', paddingTop: 48 },
  emptyText: { fontWeight: typography.bodyWeight },
});