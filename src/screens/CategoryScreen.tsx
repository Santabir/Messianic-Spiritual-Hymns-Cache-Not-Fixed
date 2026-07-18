import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { FlatList, Pressable, StyleSheet, Text, View, TouchableOpacity, Modal, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';
import { useNotifications } from '../context/NotificationContext';
import { colors, typography } from '../theme/colors';
import type { Category } from '../types/hymns';
import type { CategoryScreenProps } from '../types/navigation';
import { getCategories } from '../utils/hymnsData';

export default function CategoryScreen({ navigation }: CategoryScreenProps) {
  const { fontSize, setFontSize, activeTheme, setActiveTheme, globalLanguage, setGlobalLanguage, isSettingsVisible, setSettingsVisible } = useSettings();
  const { unreadCount } = useNotifications();

  const currentLanguage = globalLanguage || 'english';
  const categories = getCategories(currentLanguage);

  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light': return { background: '#FFFFFF', text: '#000000', card: '#F0F0F0', cardText: '#000000', icon: '#000000', modalBg: '#F9F9F9', modalButton: '#E0E0E0', secondaryText: '#666666' };
      case 'vscode': return { background: '#041C32', text: '#D4D4D4', card: '#062846', cardText: '#D4D4D4', icon: '#569CD6', modalBg: '#062846', modalButton: '#0A365C', secondaryText: '#9CDCFE' };
      case 'sepia': return { background: '#F4ECD8', text: '#433422', card: '#EAE0C8', cardText: '#433422', icon: '#D97757', modalBg: '#F4ECD8', modalButton: '#EAE0C8', secondaryText: '#7A6348' };
      case 'nord': return { background: '#2E3440', text: '#ECEFF4', card: '#3B4252', cardText: '#ECEFF4', icon: '#88C0D0', modalBg: '#2E3440', modalButton: '#3B4252', secondaryText: '#D8DEE9' };
      case 'midnight_rose': return { background: '#2B1A20', text: '#F0DDE2', card: '#3A252C', cardText: '#F0DDE2', icon: '#D96B85', modalBg: '#2B1A20', modalButton: '#3A252C', secondaryText: '#A68A92' };
      case 'dark':
      default: return { background: colors.primaryBackground, text: '#F0F0F0', card: colors.cardBackground, cardText: '#121212', icon: '#F0F0F0', modalBg: '#1E1E1E', modalButton: '#2A2A2A', secondaryText: '#A0A0A0' };
    }
  };

  const currentColors = getThemeColors();

  const handleCategoryPress = (category: Category) => {
    navigation.navigate('SongList', {
      language: currentLanguage,
      categoryId: category.id,
      categoryName: category.name,
    });
  };

  const toggleLanguage = () => {
    setGlobalLanguage(currentLanguage === 'nepali' ? 'english' : 'nepali');
  };

  const handleEmailFeedback = async () => {
    const email = 'santabir428@gmail.com';
    const subject = encodeURIComponent('Feedback: Christian Hymns App');
    const url = `mailto:${email}?subject=${subject}`;
    try {
      await Linking.openURL(url);
    } catch (error) {
      alert(`Could not open mail app. Please email us at: ${email}`);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <View style={styles.headerContainer}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Favorites' as any)} style={styles.iconButton}>
            <Ionicons name="heart" size={24} color={currentColors.icon} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSettingsVisible(true)} style={styles.iconButton}>
            <Ionicons name="settings-outline" size={24} color={currentColors.icon} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.headerTitle, { color: currentColors.text }]}>
          {currentLanguage === 'nepali' ? 'मेसियानिक आत्मिक भजन' : 'Messianic Spiritual Hymns'}
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Notifications' as any)} style={{ position: 'relative' }}>
            <Ionicons name="notifications-outline" size={24} color={currentColors.icon} />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={toggleLanguage} style={[styles.toggleButton, { borderColor: currentColors.text }]}>
            <Text style={[styles.toggleText, { color: currentColors.text }]}>
              {currentLanguage === 'nepali' ? 'ENG' : 'नेपाली'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        contentContainerStyle={styles.listContent}
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isNewHymns = item.id === 'new_hymns';
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => handleCategoryPress(item)}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: isNewHymns ? '#FFF2C5' : currentColors.card },
                pressed && styles.cardPressed,
              ]}
            >
              <Text 
                style={[
                  styles.cardTitle, 
                  { 
                    color: isNewHymns ? '#FF5E5E' : currentColors.cardText, 
                    fontSize: Math.max(16, fontSize - 2),
                    textShadowColor: isNewHymns ? 'rgba(255, 94, 94, 0.3)' : 'transparent',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 4,
                  }
                ]}
              >
                {item.name}
              </Text>
              <Ionicons color={isNewHymns ? '#000000' : currentColors.cardText} name="chevron-forward" size={20} />
            </Pressable>
          );
        }}
        showsVerticalScrollIndicator={false}
      />

      <Modal animationType="fade" transparent={true} visible={isSettingsVisible} onRequestClose={() => setSettingsVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentColors.modalBg, borderColor: currentColors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentColors.text }]}>Settings</Text>
              <TouchableOpacity onPress={() => setSettingsVisible(false)}>
                <Ionicons name="close" size={24} color={currentColors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: currentColors.secondaryText }]}>Text Size</Text>
              <View style={[styles.fontControls, { backgroundColor: currentColors.modalButton }]}>
                <TouchableOpacity style={styles.actionButton} onPress={() => setFontSize(Math.max(12, fontSize - 2))}>
                  <Text style={[styles.actionButtonText, { color: currentColors.text }]}>A-</Text>
                </TouchableOpacity>
                <Text style={[styles.fontSizeValue, { color: currentColors.text }]}>{fontSize}</Text>
                <TouchableOpacity style={styles.actionButton} onPress={() => setFontSize(Math.min(24, fontSize + 2))}>
                  <Text style={[styles.actionButtonText, { color: currentColors.text }]}>A+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.settingSection}>
              <Text style={[styles.settingLabel, { color: currentColors.secondaryText }]}>Theme</Text>
              <View style={styles.themeControls}>
                {['dark', 'light', 'vscode', 'sepia', 'nord', 'midnight_rose'].map((t) => {
                  let displayName = 'Dark';
                  if (t === 'light') displayName = 'Light';
                  if (t === 'vscode') displayName = 'Blue';
                  if (t === 'sepia') displayName = 'Sepia';
                  if (t === 'nord') displayName = 'Nord';
                  if (t === 'midnight_rose') displayName = 'Rose';
                  return (
                    <TouchableOpacity
                      key={t}
                      style={[styles.themeButton, { backgroundColor: currentColors.modalButton }, activeTheme === t && styles.themeButtonActive]}
                      onPress={() => setActiveTheme(t as typeof activeTheme)}
                    >
                      <Text style={[styles.themeButtonText, { color: currentColors.secondaryText }, activeTheme === t && styles.themeButtonTextActive]}>
                        {displayName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* RESTORED DOWNLOADS SECTION */}
            <View style={styles.settingSection}>
              <Text style={[styles.settingLabel, { color: currentColors.secondaryText }]}>Downloads</Text>
              <TouchableOpacity 
                style={[styles.feedbackButton, { backgroundColor: currentColors.modalButton }]} 
                onPress={() => {
                  setSettingsVisible(false);
                  navigation.navigate('DownloadAll' as any, { language: currentLanguage });
                }}
              >
                <Ionicons name="download-outline" size={20} color={currentColors.text} style={{ marginRight: 8 }} />
                <Text style={[styles.feedbackButtonText, { color: currentColors.text }]}>Download All Music</Text>
              </TouchableOpacity>
            </View>

          <View style={styles.settingSection}>
              <Text style={[styles.settingLabel, { color: currentColors.secondaryText }]}>Support & Feedback</Text>
              
              <TouchableOpacity style={[styles.feedbackButton, { backgroundColor: currentColors.modalButton, marginBottom: 10 }]} onPress={handleEmailFeedback}>
                <Ionicons name="mail-outline" size={20} color={currentColors.text} style={{ marginRight: 8 }} />
                <Text style={[styles.feedbackButtonText, { color: currentColors.text }]}>Send Suggestion</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.feedbackButton, { backgroundColor: currentColors.modalButton }]} 
                onPress={() => {
                  setSettingsVisible(false); // Close modal first
                  navigation.navigate('AboutApp' as any); // Navigate to new screen
                }}
              >
                <Ionicons name="information-circle-outline" size={20} color={currentColors.text} style={{ marginRight: 8 }} />
                <Text style={[styles.feedbackButtonText, { color: currentColors.text }]}>About The App</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, marginBottom: 10 },
  iconButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: typography.headingWeight, textAlign: 'center', flex: 1 },
  toggleButton: { borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: 'transparent' },
  toggleText: { fontWeight: '600', fontSize: 12 },
  badge: { position: 'absolute', top: -4, right: -6, backgroundColor: '#FF3B30', borderRadius: 10, width: 18, height: 18, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  listContent: { gap: 12, paddingBottom: 24, paddingHorizontal: 20 },
  card: { alignItems: 'center', borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 18 },
  cardPressed: { opacity: 0.85 },
  cardTitle: { flex: 1, fontWeight: typography.headingWeight, marginRight: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.6)', justifyContent: 'center', padding: 20 },
  modalContent: { borderRadius: 16, padding: 24, borderWidth: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  settingSection: { marginBottom: 24 },
  settingLabel: { fontSize: 14, marginBottom: 12 },
  fontControls: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, padding: 4 },
  actionButton: { paddingHorizontal: 16, paddingVertical: 8 },
  actionButtonText: { fontSize: 16, fontWeight: 'bold' },
  fontSizeValue: { fontSize: 16, paddingHorizontal: 12, minWidth: 40, textAlign: 'center' },
  themeControls: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  themeButton: { width: '31%', paddingVertical: 10, alignItems: 'center', borderRadius: 8, borderWidth: 1, borderColor: 'transparent', marginBottom: 4 },
  themeButtonActive: { borderColor: '#4DA8DA', backgroundColor: 'rgba(77, 168, 218, 0.1)' },
  themeButtonText: { fontSize: 14, fontWeight: '600' },
  themeButtonTextActive: { color: '#4DA8DA' },
  feedbackButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 8 },
  feedbackButtonText: { fontSize: 16, fontWeight: '600' },
});