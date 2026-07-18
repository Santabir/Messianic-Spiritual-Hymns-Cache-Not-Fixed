import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings } from '../context/SettingsContext';
import { colors, typography } from '../theme/colors';
import type { RootStackParamList } from '../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface ScreenHeaderProps {
  title: string;
  showHomeButton?: boolean;
  onHomePress?: () => void;
}

export default function ScreenHeader({
  title,
  showHomeButton = false,
  onHomePress,
}: ScreenHeaderProps) {
  const navigation = useNavigation<NavigationProp>();
  
  // Grab the global settings
  const { fontSize, activeTheme } = useSettings();

  // Define our dynamic theme color palette
  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light':
        return { background: '#FFFFFF', text: '#000000', icon: '#000000', divider: '#E0E0E0' };
      case 'vscode':
        return { background: '#041C32', text: '#D4D4D4', icon: '#569CD6', divider: '#0A365C' };
      
      // --- NEW THEMES ---
      case 'sepia':
        return { background: '#F4ECD8', text: '#433422', icon: '#D97757', divider: '#EAE0C8' };
      case 'nord':
        return { background: '#2E3440', text: '#ECEFF4', icon: '#88C0D0', divider: '#3B4252' };
      case 'midnight_rose':
        return { background: '#2B1A20', text: '#F0DDE2', icon: '#D96B85', divider: '#3A252C' };
      
      case 'dark':
      default:
        return { background: colors.primaryBackground, text: colors.primaryText, icon: colors.primaryText, divider: colors.divider };
    }
  };

  const currentColors = getThemeColors();

  return (
    <View style={styles.wrapper}>
      <View style={[styles.headerContainer, { backgroundColor: currentColors.background }]}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.iconButton}
        >
          <Ionicons color={currentColors.icon} name="chevron-back" size={24} />
        </Pressable>

        {/* Set the header title to always be slightly larger than the base font size */}
        <Text 
          numberOfLines={2} 
          style={[styles.headerTitle, { color: currentColors.text, fontSize: fontSize + 2 }]}
        >
          {title}
        </Text>

        {showHomeButton && onHomePress ? (
          <Pressable
            accessibilityLabel="Go to categories"
            accessibilityRole="button"
            onPress={onHomePress}
            style={styles.iconButton}
          >
            <Ionicons color={currentColors.icon} name="home-outline" size={24} />
          </Pressable>
        ) : (
          <View style={styles.iconPlaceholder} />
        )}
      </View>
      <View style={[styles.divider, { backgroundColor: currentColors.divider }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
  },
  headerContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
  },
  iconPlaceholder: {
    minHeight: 44,
    minWidth: 44,
  },
  headerTitle: {
    flex: 1,
    fontWeight: typography.headingWeight,
    paddingHorizontal: 8,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
});