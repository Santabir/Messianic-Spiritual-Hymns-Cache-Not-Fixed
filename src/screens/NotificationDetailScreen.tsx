import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';
import ScreenHeader from '../components/ScreenHeader';
import { colors, typography } from '../theme/colors';

export default function NotificationDetailScreen({ route, navigation }: any) {
  // Grab the data passed from the NotificationScreen
  const { title, date, message, details } = route.params;
  const { fontSize, activeTheme, globalLanguage } = useSettings();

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

  // Format the date to be easily readable
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <ScreenHeader 
        title={title} 
        showHomeButton={true} 
        onHomePress={() => navigation.navigate('Category', { language: globalLanguage || 'english' })} 
      />
      
      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: currentColors.card, borderColor: currentColors.divider }]}>
          <Text style={[styles.dateText, { color: currentColors.secondaryText }]}>
            {formatDate(date)}
          </Text>
          
          <View style={[styles.divider, { backgroundColor: currentColors.divider }]} />
          
          <Text style={[styles.detailText, { color: currentColors.text, fontSize: fontSize }]}>
            {/* If 'details' is provided in JSON, show it. Otherwise, fallback to the short 'message' */}
            {details || message}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  contentContainer: { padding: 20, paddingBottom: 40 },
  card: { padding: 20, borderRadius: 12, borderWidth: 1 },
  dateText: { fontSize: 14, fontWeight: '600', marginBottom: 16, textAlign: 'center' },
  divider: { height: 1, width: '100%', marginBottom: 20 },
  detailText: { lineHeight: 26, fontWeight: typography.bodyWeight },
});