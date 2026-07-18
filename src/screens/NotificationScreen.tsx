import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useSettings } from '../context/SettingsContext';
import { useNotifications, AppNotification } from '../context/NotificationContext';
import ScreenHeader from '../components/ScreenHeader';
import { colors, typography } from '../theme/colors';

export default function NotificationScreen({ navigation }: any) {
  const { fontSize, activeTheme, globalLanguage } = useSettings();
  const { activeNotifications, markAsRead } = useNotifications();
  
  const currentLanguage = globalLanguage || 'english';

  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light': return { background: '#FFFFFF', text: '#000000', card: '#F9F9F9', divider: '#E0E0E0', secondaryText: '#666666' };
      case 'vscode': return { background: '#041C32', text: '#D4D4D4', card: '#062846', divider: '#0A365C', secondaryText: '#9CDCFE' };
      case 'sepia': return { background: '#F4ECD8', text: '#433422', card: '#EAE0C8', divider: '#D3C4A9', secondaryText: '#7A6348' };
      case 'nord': return { background: '#2E3440', text: '#ECEFF4', card: '#3B4252', divider: '#434C5E', secondaryText: '#D8DEE9' };
      case 'midnight_rose': return { background: '#2B1A20', text: '#F0DDE2', card: '#3A252C', divider: '#4A2F39', secondaryText: '#A68A92' };
      case 'dark':
      default: return { background: colors.primaryBackground, text: colors.primaryText, card: '#1E1E1E', divider: colors.divider, secondaryText: colors.secondaryText };
    }
  };

  const currentColors = getThemeColors();

  const handlePress = (notif: AppNotification) => {
      markAsRead(notif.id);
      
      if (notif.type === 'new_song' && notif.targetCategoryId) {
        // Navigate to the new song
        navigation.navigate('SongList', {
          language: currentLanguage,
          categoryId: notif.targetCategoryId,
          categoryName: currentLanguage === 'nepali' ? 'नयाँ भजनहरू' : 'New Hymns'
        });
      } else if (notif.type === 'about_app') {
        // Navigate directly to the About App screen
        navigation.navigate('AboutApp' as any);
      } else {
        // Navigate to the Detail Screen for general updates
        navigation.navigate('NotificationDetail', {
          title: notif.title,
          date: notif.date,
          message: notif.message,
          details: notif.details 
        });
      }
    };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const screenTitle = currentLanguage === 'nepali' ? 'सूचनाहरू' : 'NOTIFICATIONS';
  const emptyText = currentLanguage === 'nepali' ? 'कुनै नयाँ सूचना छैन।' : 'No new notifications.';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <ScreenHeader title={screenTitle} showHomeButton={false} />
      
      <FlatList
        data={activeNotifications.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color={currentColors.secondaryText} />
            <Text style={[styles.emptyText, { color: currentColors.secondaryText, fontSize }]}>
              {emptyText}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.card, { backgroundColor: currentColors.card, borderColor: currentColors.divider }]} 
            onPress={() => handlePress(item)}
          >
            <View style={styles.cardHeader}>
              <View style={styles.titleRow}>
                <Ionicons name={item.type === 'new_song' ? 'musical-notes' : 'information-circle'} size={20} color={currentColors.text} />
                <Text style={[styles.cardTitle, { color: currentColors.text, fontSize }]}>{item.title}</Text>
              </View>
              <Text style={[styles.dateText, { color: currentColors.secondaryText }]}>{formatDate(item.date)}</Text>
            </View>
            <Text style={[styles.messageText, { color: currentColors.secondaryText, fontSize: fontSize - 2 }]}>{item.message}</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 16, gap: 12 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  cardTitle: { fontWeight: 'bold' },
  dateText: { fontSize: 12 },
  messageText: { lineHeight: 20 },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100, gap: 16 },
  emptyText: { fontWeight: typography.bodyWeight },
});