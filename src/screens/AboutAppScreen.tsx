import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';
import ScreenHeader from '../components/ScreenHeader';
import { colors, typography } from '../theme/colors';

export default function AboutAppScreen({ navigation }: any) {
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
  
  const isNepali = globalLanguage === 'nepali';
  const screenTitle = isNepali ? 'एपको बारेमा' : 'ABOUT THE APP';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <ScreenHeader 
        title={screenTitle} 
        showHomeButton={true} 
        onHomePress={() => navigation.navigate('Category', { language: globalLanguage || 'english' })} 
      />
      
      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: currentColors.card, borderColor: currentColors.divider }]}>
          
          {/* PURPOSE SECTION */}
          <Text style={[styles.heading, { color: currentColors.text }]}>
            {isNepali ? 'उद्देश्य' : 'Our Purpose'}
          </Text>
          <Text style={[styles.bodyText, { color: currentColors.text, fontSize: fontSize }]}>
            {isNepali 
              ? 'मेसियानिक आत्मिक भजन (Messianic Spiritual Hymns) मा स्वागत छ। यस एपको मुख्य उद्देश्य हाम्रो प्रभुको लागि भजन गाउन भजन सङ्ग्रहलाई सजिलै उपलब्ध गराउनु हो।' 
              : 'Welcome to Messianic Spiritual Hymns. The main purpose of this app is making the song book easily accessible to sing hymns for our glorious Lord.'}
          </Text>
          
          <Text style={[styles.bodyText, { color: currentColors.text, fontSize: fontSize }]}>
            {isNepali ? (
              <Text>कृपया ध्यान दिनुहोस्, यो एपभरि प्रभुको नामलाई <Text style={{fontWeight: 'bold'}}>येशुआ (Yeshua)</Text> मा पुनर्स्थापित गरिएको छ।</Text>
            ) : (
              <Text>Please note that throughout this application, the name of the Lord has been restored to <Text style={{fontWeight: 'bold'}}>Yeshua</Text>.</Text>
            )}
          </Text>

          <View style={[styles.divider, { backgroundColor: currentColors.divider }]} />

          {/* FEATURES SECTION */}
          <Text style={[styles.heading, { color: currentColors.text }]}>
            {isNepali ? 'सुविधा तथा फाइदाहरू' : 'Features & Advantages'}
          </Text>
          <Text style={[styles.bodyText, { color: currentColors.text, fontSize: fontSize }]}>
            {isNepali 
              ? 'हामीले यस एपलाई तपाईंको आराधनाको लागि एउटा फाइदाजनक साधनको रूपमा बनाएका छौं:' 
              : 'We have designed this app to be a powerful tool for your worship:'}
          </Text>
          
          <View style={styles.bulletRow}>
            <Text style={[styles.bulletPoint, { color: currentColors.text, fontSize: fontSize }]}>•</Text>
            <Text style={[styles.bulletText, { color: currentColors.text, fontSize: fontSize }]}>
              {isNepali ? 'सजिलैसँग अंग्रेजी र नेपाली भाषा परिवर्तन गर्न सकिने।' : 'Easily toggle between English and Nepali languages.'}
            </Text>
          </View>
          <View style={styles.bulletRow}>
            <Text style={[styles.bulletPoint, { color: currentColors.text, fontSize: fontSize }]}>•</Text>
            <Text style={[styles.bulletText, { color: currentColors.text, fontSize: fontSize }]}>
              {isNepali ? 'अक्षरको आकार र सुन्दर थिमहरू (Dark, Sepia, र Rose) परिवर्तन गरेर आफ्नो पढ्ने अनुभवलाई राम्रो बनाउन सकिने।' : 'Customize your reading experience with adjustable text sizes and beautiful themes (including Dark, Sepia, and Rose).'}
            </Text>
          </View>
          <View style={styles.bulletRow}>
            <Text style={[styles.bulletPoint, { color: currentColors.text, fontSize: fontSize }]}>•</Text>
            <Text style={[styles.bulletText, { color: currentColors.text, fontSize: fontSize }]}>
              {isNepali ? 'इन्टरनेट बिना (offline) सुन्नको लागि "Download All" सुविधा।' : '"Download All" functionality for offline listening.'}
            </Text>
          </View>
          <View style={styles.bulletRow}>
            <Text style={[styles.bulletPoint, { color: currentColors.text, fontSize: fontSize }]}>•</Text>
            <Text style={[styles.bulletText, { color: currentColors.text, fontSize: fontSize }]}>
              {isNepali ? 'भजन नम्बरहरू हाम्रो हालको आत्मिक भजन सङ्ग्रहको आधारमा राखिएका छन्।' : 'The song numbers are maintained based on our existing spiritual songbook.'}
            </Text>
          </View>
          <View style={styles.bulletRow}>
            <Text style={[styles.bulletPoint, { color: currentColors.text, fontSize: fontSize }]}>•</Text>
            <Text style={[styles.bulletText, { color: currentColors.text, fontSize: fontSize }]}>
              {isNepali ? 'भजन सङ्ग्रहमा नयाँ भजन थपिँदा तुरुन्तै जानकारी (notification) आउने।' : 'Get notified instantly when new songs are added to the hymnal.'}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: currentColors.divider }]} />

          {/* WORK IN PROGRESS SECTION */}
          <Text style={[styles.heading, { color: currentColors.text }]}>
            {isNepali ? 'कार्यरत' : 'Work in Progress'}
          </Text>
          <Text style={[styles.bodyText, { color: currentColors.text, fontSize: fontSize }]}>
            {isNepali 
              ? 'यो एप अझै बन्दैछ। अहिले केही भजनहरूमा संगीत (music) र "About the song" को विवरण छैन। यसमा काम भइरहेको छ र भविष्यमा बिस्तारै अपडेट गरिनेछ।' 
              : 'This app is a growing project. Currently, some of the songs do not contain music audio or "About the song" details. These are currently under process and will be updated gradually in the future.'}
          </Text>

          <View style={[styles.divider, { backgroundColor: currentColors.divider }]} />

          {/* FEEDBACK SECTION */}
          <Text style={[styles.heading, { color: currentColors.text }]}>
            {isNepali ? 'सुझावहरू' : 'Feedback & Suggestions'}
          </Text>
          <Text style={[styles.bodyText, { color: currentColors.text, fontSize: fontSize }]}>
            {isNepali ? (
              <Text>हामी तपाईंको सुझावहरूको सधैं स्वागत गर्दछौं! यदि तपाईंले एपमा कुनै समस्या वा भजनको शब्दहरूमा गल्ती भेटाउनुभयो भने, कृपया हामीलाई भन्नुहोस्। तपाईंले सेटिङ मेनुमा रहेको <Text style={{fontWeight: 'bold'}}>"Send Suggestion"</Text> मा क्लिक गरेर हामीलाई सन्देश पठाउन सक्नुहुन्छ।</Text>
            ) : (
              <Text>We are always open to feedback and suggestions! If you find any bugs, errors in the app, or mistakes in the lyrics, please let us know. You can easily reach out by clicking on <Text style={{fontWeight: 'bold'}}>"Send Suggestion"</Text> inside the Settings menu.</Text>
            )}
          </Text>

          <View style={[styles.divider, { backgroundColor: currentColors.divider }]} />

          {/* DISCLAIMER SECTION */}
          <Text style={[styles.disclaimerText, { color: currentColors.text }]}>
            {isNepali 
              ? 'यो एप सन्तहरूको फाइदा र असल नियतले बनाइएको हो, आत्मिक संगति (SPIRITUAL MEETING) मा मोबाइल फोन चलाउन प्रोत्साहन गर्नको लागि होइन।' 
              : 'THIS APP IS CREATED WITH GOOD INTENTION AND BENEFITS OF THE SAINT NOT TO ENCOURAGE INDIVIDUAL TO USE MOBILE PHONE IN SPIRITUAL MEETING.'}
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
  heading: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  bodyText: { lineHeight: 26, marginBottom: 16, fontWeight: typography.bodyWeight },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, paddingRight: 10 },
  bulletPoint: { marginRight: 8, fontWeight: 'bold' },
  bulletText: { lineHeight: 24, flex: 1, fontWeight: typography.bodyWeight },
  divider: { height: 1, width: '100%', marginVertical: 20 },
  disclaimerText: { 
    fontSize: 14, 
    fontWeight: '900', 
    textAlign: 'center', 
    lineHeight: 22, 
    marginTop: 10,
    letterSpacing: 0.5 
  },
});