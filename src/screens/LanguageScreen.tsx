import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';
import { colors, typography } from '../theme/colors';
import type { Language } from '../types/hymns';
import type { RootStackParamList } from '../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Language'>;

const LANGUAGE_OPTIONS: { label: string; value: Language }[] = [
  { label: 'नेपाली', value: 'nepali' },
  { label: 'English', value: 'english' },
];

export default function LanguageScreen() {
  const navigation = useNavigation<NavigationProp>();
  
  // Grab the global settings
  const { fontSize, activeTheme } = useSettings();

  // Define our dynamic theme color palette
  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light':
        return {
          background: '#FFFFFF',
          text: '#000000',
          border: '#000000',
        };
      case 'vscode':
        return {
          background: '#041C32', // Deep blue
          text: '#D4D4D4',       // VS Code text gray
          border: '#569CD6',     // VS Code accent blue for the button borders
        };
      case 'dark':
      default:
        return {
          background: colors.primaryBackground,
          text: colors.primaryText,
          border: colors.accent,
        };
    }
  };

  const currentColors = getThemeColors();

  const handleSelectLanguage = (language: Language) => {
    navigation.navigate('Category', { language });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: currentColors.text, fontSize: fontSize + 6 }]}>
          Select the language
        </Text>
        <View style={styles.buttonGroup}>
          {LANGUAGE_OPTIONS.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityLabel={`Select ${option.label}`}
              onPress={() => handleSelectLanguage(option.value)}
              style={({ pressed }) => [
                styles.pillButton,
                { borderColor: currentColors.border },
                pressed && styles.pillButtonPressed,
              ]}
            >
              <Text style={[styles.pillButtonText, { color: currentColors.text, fontSize: fontSize }]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontWeight: typography.headingWeight,
    marginBottom: 32,
    textAlign: 'center',
  },
  buttonGroup: {
    gap: 16,
    width: '100%',
    maxWidth: 280,
  },
  pillButton: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  pillButtonPressed: {
    opacity: 0.7,
  },
  pillButtonText: {
    fontWeight: typography.bodyWeight,
  },
});