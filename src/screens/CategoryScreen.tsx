import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';
import { colors, typography } from '../theme/colors';
import type { Category } from '../types/hymns';
import type { CategoryScreenProps } from '../types/navigation';
import { getCategories } from '../utils/hymnsData';

export default function CategoryScreen({ navigation, route }: CategoryScreenProps) {
  const [currentLanguage, setCurrentLanguage] = useState(route.params.language);
  const categories = getCategories(currentLanguage);

  // Settings State 
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  
  // Grab the global settings
  const { fontSize, setFontSize, activeTheme, setActiveTheme } = useSettings();

  // Define our dynamic theme color palette
  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light':
        return {
          background: '#FFFFFF',
          text: '#000000',
          card: '#F0F0F0',
          cardText: '#000000',
          icon: '#000000',
          modalBg: '#F9F9F9',
          modalButton: '#E0E0E0',
          secondaryText: '#666666',
        };
      case 'vscode':
        return {
          background: '#041C32',
          text: '#D4D4D4',
          card: '#062846',
          cardText: '#D4D4D4',
          icon: '#569CD6',
          modalBg: '#062846',
          modalButton: '#0A365C',
          secondaryText: '#9CDCFE',
        };
      case 'dark':
      default:
        return {
          background: colors.primaryBackground,
          text: '#F0F0F0',
          card: colors.cardBackground,
          cardText: '#121212',
          icon: '#F0F0F0',
          modalBg: '#1E1E1E',
          modalButton: '#2A2A2A',
          secondaryText: '#A0A0A0',
        };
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
    setCurrentLanguage((prev) => (prev === 'nepali' ? 'english' : 'nepali'));
  };

  const handleEmailFeedback = async () => {
      const email = 'santabir428@gmail.com';
      // We encode the subject so spaces don't break the URL
      const subject = encodeURIComponent('Feedback: Christian Hymns App');
      const url = `mailto:${email}?subject=${subject}`;

      try {
        // Check if the device knows how to open email links
        const supported = await Linking.canOpenURL(url);
        
        if (supported) {
          await Linking.openURL(url);
        } else {
          // Fallback: If no mail app is found, show this alert instead of a blank page
          alert(`Could not open mail app. Please email us at: ${email}`);
        }
      } catch (error) {
        alert(`Could not open mail app. Please email us at: ${email}`);
      }
    };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <View style={styles.headerContainer}>
        
        {/* Favorites & Settings Buttons Group */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Favorites' as any)} style={styles.iconButton}>
            <Ionicons name="heart" size={24} color={currentColors.icon} />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => setIsSettingsVisible(true)} style={styles.iconButton}>
            <Ionicons name="settings-outline" size={24} color={currentColors.icon} />
          </TouchableOpacity>
        </View>

        {/* Dynamic Title */}
        <Text style={[styles.headerTitle, { color: currentColors.text }]}>
          {currentLanguage === 'nepali' ? 'मेसियानिक आत्मिक भजन' : 'Messianic Spiritual Hymns'}
        </Text>

        {/* Language Toggle Button */}
        <TouchableOpacity 
          onPress={toggleLanguage} 
          style={[styles.toggleButton, { borderColor: currentColors.text }]}
        >
          <Text style={[styles.toggleText, { color: currentColors.text }]}>
            {currentLanguage === 'nepali' ? 'ENG' : 'नेपाली'}
          </Text>
        </TouchableOpacity>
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
                // Override background color if it's the New Hymns category
                { backgroundColor: isNewHymns ? '#FFF2C5' : currentColors.card },
                pressed && styles.cardPressed,
              ]}
            >
              <Text 
                style={[
                  styles.cardTitle, 
                  { 
                    // Override text color if it's the New Hymns category
                    color: isNewHymns ? '#FF5E5E' : currentColors.cardText, 
                    fontSize: Math.max(16, fontSize - 2),
                    // Adds a soft glowing shadow to the text like your picture
                    textShadowColor: isNewHymns ? 'rgba(255, 94, 94, 0.3)' : 'transparent',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 4,
                  }
                ]}
              >
                {item.name}
              </Text>
              <Ionicons 
                color={isNewHymns ? '#000000' : currentColors.cardText} 
                name="chevron-forward" 
                size={20} 
              />
            </Pressable>
          );
        }}
        showsVerticalScrollIndicator={false}
      />

      {/* Settings Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isSettingsVisible}
        onRequestClose={() => setIsSettingsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentColors.modalBg, borderColor: currentColors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentColors.text }]}>Settings</Text>
              <TouchableOpacity onPress={() => setIsSettingsVisible(false)}>
                <Ionicons name="close" size={24} color={currentColors.text} />
              </TouchableOpacity>
            </View>

            {/* Font Size Setting */}
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: currentColors.secondaryText }]}>Text Size</Text>
              <View style={[styles.fontControls, { backgroundColor: currentColors.modalButton }]}>
                <TouchableOpacity 
                  style={styles.actionButton} 
                  onPress={() => setFontSize(Math.max(12, fontSize - 2))}
                >
                  <Text style={[styles.actionButtonText, { color: currentColors.text }]}>A-</Text>
                </TouchableOpacity>
                <Text style={[styles.fontSizeValue, { color: currentColors.text }]}>{fontSize}</Text>
                <TouchableOpacity 
                  style={styles.actionButton} 
                  onPress={() => setFontSize(Math.min(24, fontSize + 2))}
                >
                  <Text style={[styles.actionButtonText, { color: currentColors.text }]}>A+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Theme Setting */}
            <View style={styles.settingSection}>
              <Text style={[styles.settingLabel, { color: currentColors.secondaryText }]}>Theme</Text>
              <View style={styles.themeControls}>
                {['dark', 'light', 'vscode'].map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.themeButton,
                      { backgroundColor: currentColors.modalButton },
                      activeTheme === t && styles.themeButtonActive,
                    ]}
                    onPress={() => setActiveTheme(t as typeof activeTheme)}
                  >
                    <Text style={[
                      styles.themeButtonText,
                      { color: currentColors.secondaryText },
                      activeTheme === t && styles.themeButtonTextActive
                    ]}>
                      {t === 'dark' ? 'Default' : t === 'light' ? 'Light' : 'Blue'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Feedback Setting */}
            <View style={styles.settingSection}>
              <Text style={[styles.settingLabel, { color: currentColors.secondaryText }]}>Support & Feedback</Text>
              <TouchableOpacity 
                style={[styles.feedbackButton, { backgroundColor: currentColors.modalButton }]} 
                onPress={handleEmailFeedback}
              >
                <Ionicons name="mail-outline" size={20} color={currentColors.text} style={{ marginRight: 8 }} />
                <Text style={[styles.feedbackButtonText, { color: currentColors.text }]}>Send Suggestion</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 10,
  },
  iconButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: typography.headingWeight,
    textAlign: 'center',
    flex: 1,
  },
  toggleButton: {
    borderRadius: 20,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'transparent',
  },
  toggleText: {
    fontWeight: '600',
    fontSize: 12,
  },
  listContent: {
    gap: 12,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  card: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardTitle: {
    flex: 1,
    fontWeight: typography.headingWeight,
    marginRight: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  settingSection: {
    marginBottom: 24,
  },
  settingLabel: {
    fontSize: 14,
    marginBottom: 12,
  },
  fontControls: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    padding: 4,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  fontSizeValue: {
    fontSize: 16,
    paddingHorizontal: 12,
    minWidth: 40,
    textAlign: 'center',
  },
  themeControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  themeButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  themeButtonActive: {
    borderColor: '#4DA8DA', 
    backgroundColor: 'rgba(77, 168, 218, 0.1)',
  },
  themeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  themeButtonTextActive: {
    color: '#4DA8DA',
  },
  feedbackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
  },
  feedbackButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});