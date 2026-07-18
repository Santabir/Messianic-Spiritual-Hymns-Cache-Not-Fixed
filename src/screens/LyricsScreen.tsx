import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useFavorites } from '../context/FavoritesContext';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GestureDetector, Gesture, Directions } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, runOnJS, withTiming } from 'react-native-reanimated';

import ScreenHeader from '../components/ScreenHeader';
import WebViewPlayer from '../components/WebViewPlayer';
import { colors, typography } from '../theme/colors';
import type { LyricsScreenProps } from '../types/navigation';
import { getSongById, getSongsByCategory } from '../utils/hymnsData';

export default function LyricsScreen({ navigation, route }: LyricsScreenProps) {
  const { language, songId, categoryId } = route.params as any;
  const song = getSongById(songId);
  const [infoVisible, setInfoVisible] = useState(false);
  
  const { fontSize, activeTheme } = useSettings();
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFav = isFavorite(songId);

  const [isPlayerVisible, setIsPlayerVisible] = useState(false);
  const playerHeight = useSharedValue(0); 

  const togglePlayer = () => {
    if (isPlayerVisible) {
      setIsPlayerVisible(false);
      playerHeight.value = withTiming(0);
    } else {
      setIsPlayerVisible(true);
      playerHeight.value = withTiming(200); 
    }
  };

  const pinchScale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      pinchScale.value = Math.max(0.8, Math.min(savedScale.value * e.scale, 3));
    })
    .onEnd(() => {
      savedScale.value = pinchScale.value;
    });

  const animatedTextStyle = useAnimatedStyle(() => {
    const currentFontSize = fontSize * pinchScale.value;
    return {
      fontSize: currentFontSize,
      lineHeight: currentFontSize * typography.lyricLineHeight,
    };
  });

  const animatedPlayerStyle = useAnimatedStyle(() => {
    return {
      height: playerHeight.value,
      opacity: playerHeight.value > 0 ? 1 : 0,
      paddingVertical: playerHeight.value > 0 ? 16 : 0,
    };
  });

  const goToNextSong = () => {
    if (!categoryId) return;
    const categorySongs = getSongsByCategory(categoryId, language);
    const currentIndex = categorySongs.findIndex((s) => s.id === songId);
    
    if (currentIndex !== -1 && currentIndex < categorySongs.length - 1) {
      navigation.replace('Lyrics', { 
        language, 
        songId: categorySongs[currentIndex + 1].id, 
        categoryId,
        animation_type: 'slide_from_right'
      });
    }
  };

  const goToPrevSong = () => {
    if (!categoryId) return;
    const categorySongs = getSongsByCategory(categoryId, language);
    const currentIndex = categorySongs.findIndex((s) => s.id === songId);
    
    if (currentIndex > 0) {
      navigation.replace('Lyrics', { 
        language, 
        songId: categorySongs[currentIndex - 1].id, 
        categoryId,
        animation_type: 'slide_from_left' 
      });
    }
  };

  const swipeLeft = Gesture.Fling().direction(Directions.LEFT).onEnd(() => { runOnJS(goToNextSong)(); });
  const swipeRight = Gesture.Fling().direction(Directions.RIGHT).onEnd(() => { runOnJS(goToPrevSong)(); });
  const composedGestures = Gesture.Simultaneous(pinchGesture, swipeLeft, swipeRight);

  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light': 
        return { background: '#FFFFFF', text: '#000000', card: '#F0F0F0', icon: '#000000', secondaryText: '#333333', accent: '#569CD6' };
      case 'vscode': 
        return { background: '#041C32', text: '#D4D4D4', card: '#062846', icon: '#569CD6', secondaryText: '#9CDCFE', accent: '#569CD6' };
      
      case 'sepia': 
        return { background: '#F4ECD8', text: '#433422', card: '#EAE0C8', icon: '#D97757', secondaryText: '#7A6348', accent: '#D97757' };
      case 'nord': 
        return { background: '#2E3440', text: '#ECEFF4', card: '#3B4252', icon: '#88C0D0', secondaryText: '#D8DEE9', accent: '#88C0D0' };
      case 'midnight_rose': 
        return { background: '#2B1A20', text: '#F0DDE2', card: '#3A252C', icon: '#D96B85', secondaryText: '#A68A92', accent: '#D96B85' };
      
      case 'dark':
      default: 
        return { background: colors.primaryBackground, text: colors.primaryText, card: colors.elevatedBackground, icon: colors.primaryText, secondaryText: colors.secondaryText, accent: '#569CD6' };
    }
  };

  const currentColors = getThemeColors();

  if (!song) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <ScreenHeader 
        showHomeButton 
        title={`${song.songNumber}. ${song.title}`} 
        onHomePress={() => navigation.navigate('Category', { language })} 
      />

      <View style={styles.actionRow}>
        <Pressable onPress={() => toggleFavorite(songId)} style={styles.actionButton}>
          <Ionicons color={isFav ? '#FF4B4B' : currentColors.icon} name={isFav ? 'heart' : 'heart-outline'} size={24} />
        </Pressable>
        <Pressable onPress={() => setInfoVisible(true)} style={styles.actionButton}>
          <Ionicons color={currentColors.icon} name="information-circle-outline" size={24} />
        </Pressable>
        <Pressable onPress={togglePlayer} style={styles.actionButton}>
          <Ionicons color={currentColors.icon} name="musical-notes-outline" size={24} />
        </Pressable>
      </View>

      <GestureDetector gesture={composedGestures}>
        <Animated.ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.Text style={[styles.lyrics, { color: currentColors.text }, animatedTextStyle]}>
            {song.lyrics}
          </Animated.Text>
        </Animated.ScrollView>
      </GestureDetector>

      <Animated.View style={[styles.playerContainer, { backgroundColor: currentColors.card }, animatedPlayerStyle]}>
        {song?.audioUrl ? (
          <WebViewPlayer 
            songId={song.id}
            audioUrl={song.audioUrl} 
            songTitle={song.title} 
            themeColors={currentColors} 
          />
        ) : (
          <Text style={{ textAlign: 'center', padding: 20, color: currentColors.secondaryText }}>No audio available for this hymn.</Text>
        )}
      </Animated.View>

      <Modal animationType="fade" onRequestClose={() => setInfoVisible(false)} transparent visible={infoVisible}>
        <Pressable onPress={() => setInfoVisible(false)} style={styles.modalOverlay}>
          <Pressable onPress={(event) => event.stopPropagation()} style={[styles.modalCard, { backgroundColor: currentColors.card }]}>
            <Text style={[styles.modalTitle, { color: currentColors.text }]}>About this song</Text>
            <Text style={[styles.modalDescription, { color: currentColors.text }]}>{song.description}</Text>
            <Pressable onPress={() => setInfoVisible(false)} style={styles.modalCloseButton}>
              <Text style={[styles.modalCloseText, { color: currentColors.text }]}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  actionRow: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 8, paddingHorizontal: 16 },
  actionButton: { alignItems: 'center', backgroundColor: 'transparent', justifyContent: 'center', minHeight: 44, minWidth: 44 },
  scrollContent: { flexGrow: 1, paddingBottom: 32, paddingHorizontal: 24, paddingTop: 8 },
  lyrics: { fontWeight: typography.bodyWeight, textAlign: 'center' },
  playerContainer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, width: '100%', overflow: 'hidden' },
  modalOverlay: { alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)', flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  modalCard: { borderRadius: 12, maxWidth: 400, padding: 24, width: '100%' },
  modalTitle: { fontSize: 18, fontWeight: typography.headingWeight, marginBottom: 12 },
  modalDescription: { fontSize: 16, fontWeight: typography.bodyWeight, lineHeight: 16 * typography.lyricLineHeight, marginBottom: 20 },
  modalCloseButton: { alignItems: 'center', alignSelf: 'flex-end', borderColor: colors.accent, borderRadius: 999, borderWidth: 1, paddingHorizontal: 20, paddingVertical: 8 },
  modalCloseText: { fontSize: 14, fontWeight: typography.bodyWeight },
});