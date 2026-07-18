import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import { WebView } from 'react-native-webview';

// Import your song data and theme context
import { getAllSongs } from '../utils/hymnsData'; 
import ScreenHeader from '../components/ScreenHeader';
import { useSettings } from '../context/SettingsContext';

type DownloadState = { progress: number; isDownloaded: boolean; isDownloading?: boolean; error?: boolean };

// Minimum bytes required to attempt a download (approx 15 MB)
const MIN_STORAGE_REQUIRED = 15 * 1024 * 1024; 

export default function DownloadAllScreen({ navigation, route }: any) {
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadStatus, setDownloadStatus] = useState<Record<string, DownloadState>>({});
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  
  const [selectedSongs, setSelectedSongs] = useState<string[]>([]);
  
  const currentLanguage = route?.params?.language || 'english';
  const { activeTheme } = useSettings();

  const webViewRef = useRef<WebView>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [activeUri, setActiveUri] = useState<string | null>(null);

  const getThemeColors = () => {
    switch (activeTheme) {
      case 'light': return { background: '#FFFFFF', text: '#000000', card: '#F0F0F0', icon: '#000000', secondaryText: '#666666', accent: '#569CD6' };
      case 'vscode': return { background: '#041C32', text: '#D4D4D4', card: '#062846', icon: '#569CD6', secondaryText: '#9CDCFE', accent: '#569CD6' };
      case 'sepia': return { background: '#F4ECD8', text: '#433422', card: '#EAE0C8', icon: '#D97757', secondaryText: '#7A6348', accent: '#D97757' };
      case 'nord': return { background: '#2E3440', text: '#ECEFF4', card: '#3B4252', icon: '#88C0D0', secondaryText: '#D8DEE9', accent: '#88C0D0' };
      case 'midnight_rose': return { background: '#2B1A20', text: '#F0DDE2', card: '#3A252C', icon: '#D96B85', secondaryText: '#A68A92', accent: '#D96B85' };
      case 'dark':
      default: return { background: '#121212', text: '#FFFFFF', card: '#1E1E1E', icon: '#FFFFFF', secondaryText: '#888888', accent: '#569CD6' };
    }
  };

  const currentColors = getThemeColors();
  const allSongs = getAllSongs();
  
  const audioSongs = allSongs.filter((song: any) => 
    song.audioUrl && song.language === currentLanguage
  );
  
  const filteredSongs = audioSongs.filter((song: any) => 
    song.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalSongs = audioSongs.length;
  const downloadedCount = audioSongs.filter(song => downloadStatus[song.id]?.isDownloaded).length;
  const isAllDownloaded = totalSongs > 0 && downloadedCount === totalSongs;

  useEffect(() => {
    const checkExistingDownloads = async () => {
      if (Platform.OS === 'web') return; 

      const statusObj: Record<string, DownloadState> = {};
      for (const song of audioSongs) {
        const fileUri = `${FileSystem.documentDirectory}${song.id}.mp3`;
        const info = await FileSystem.getInfoAsync(fileUri);
        if (info.exists) {
          statusObj[song.id] = { progress: 1, isDownloaded: true, isDownloading: false };
        }
      }
      setDownloadStatus(statusObj);
    };
    checkExistingDownloads();
  }, [audioSongs]);

  // Changed to return a Promise<boolean> so we know if it succeeded or failed
  const downloadSong = async (song: any): Promise<boolean> => {
    const fileUri = `${FileSystem.documentDirectory}${song.id}.mp3`;
    
    // 1. PRE-CHECK: Ensure device has enough space before starting
    if (Platform.OS !== 'web') {
      try {
        const freeSpace = await FileSystem.getFreeDiskStorageAsync();
        if (freeSpace < MIN_STORAGE_REQUIRED) {
          Alert.alert(
            "Storage Full", 
            "You do not have enough storage space to download this music. Please free up some space on your device."
          );
          return false; // Exit early
        }
      } catch (e) {
        console.log("Storage check unsupported on this device", e);
      }
    }

    setDownloadStatus(prev => ({ ...prev, [song.id]: { progress: 0, isDownloaded: false, isDownloading: true } }));

    return new Promise<boolean>((resolve) => {
      const downloadResumable = FileSystem.createDownloadResumable(
        song.audioUrl,
        fileUri,
        {},
        (progressEvent) => {
          const totalBytes = progressEvent.totalBytesExpectedToWrite;
          const written = progressEvent.totalBytesWritten;
          let progress = 0;
          if (totalBytes > 0) {
            progress = written / totalBytes;
          }
          setDownloadStatus(prev => ({ 
            ...prev, 
            [song.id]: { progress, isDownloaded: false, isDownloading: true } 
          }));
        }
      );

      downloadResumable.downloadAsync()
        .then((result) => {
          if (result && result.status === 200) {
            setDownloadStatus(prev => ({ ...prev, [song.id]: { progress: 1, isDownloaded: true, isDownloading: false } }));
            resolve(true); // Success
          } else {
            setDownloadStatus(prev => ({ ...prev, [song.id]: { progress: 0, isDownloaded: false, isDownloading: false, error: true } }));
            resolve(false); // Failed
          }
        })
        .catch(async (error) => {
          // 2. REACTIVE CHECK: If download crashes halfway, check if storage filled up
          if (Platform.OS !== 'web') {
            try {
              const freeSpace = await FileSystem.getFreeDiskStorageAsync();
              if (freeSpace < 5 * 1024 * 1024) { // Less than 5MB left
                Alert.alert("Storage Full", "Download stopped because your device ran out of storage space.");
              }
            } catch (e) {}
          }
          
          setDownloadStatus(prev => ({ ...prev, [song.id]: { progress: 0, isDownloaded: false, isDownloading: false, error: true } }));
          resolve(false); 
        });
    });
  };

  const handleDownloadAll = async () => {
    setIsDownloadingAll(true);
    for (const song of audioSongs) {
      if (!downloadStatus[song.id]?.isDownloaded) {
        const success = await downloadSong(song);
        
        // 3. LOOP BREAKER: If a download fails, check if the phone is full. If it is, stop the queue.
        if (!success && Platform.OS !== 'web') {
          try {
            const freeSpace = await FileSystem.getFreeDiskStorageAsync();
            if (freeSpace < MIN_STORAGE_REQUIRED) {
              break; // Stop queuing the rest of the downloads
            }
          } catch (e) {}
        }
      }
    }
    setIsDownloadingAll(false);
  };

  const toggleSelection = (songId: string) => {
    if (!downloadStatus[songId]?.isDownloaded) return;
    setSelectedSongs(prev => 
      prev.includes(songId) ? prev.filter(id => id !== songId) : [...prev, songId]
    );
  };

  const handleLongPress = (songId: string) => {
    if (downloadStatus[songId]?.isDownloaded) {
      toggleSelection(songId);
    }
  };

  const handleDeleteSelected = () => {
    Alert.alert(
      "Delete Downloads",
      `Are you sure you want to delete ${selectedSongs.length} downloaded song(s)?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            for (const id of selectedSongs) {
              try {
                const fileUri = `${FileSystem.documentDirectory}${id}.mp3`;
                await FileSystem.deleteAsync(fileUri, { idempotent: true });
                setDownloadStatus(prev => ({
                  ...prev,
                  [id]: { progress: 0, isDownloaded: false, isDownloading: false }
                }));
              } catch (e) {
                console.error("Failed to delete file:", e);
              }
            }
            
            if (playingId && selectedSongs.includes(playingId)) {
              setPlayingId(null);
              setActiveUri(null);
            }
            
            setSelectedSongs([]); 
          }
        }
      ]
    );
  };

  const handlePlaySong = async (songId: string, index: number) => {
    if (playingId === songId) {
      setPlayingId(null);
      setActiveUri(null);
      return;
    }

    const isDownloaded = downloadStatus[songId]?.isDownloaded;
    const uri = isDownloaded 
      ? `${FileSystem.documentDirectory}${songId}.mp3` 
      : audioSongs.find(s => s.id === songId)?.audioUrl;

    if (uri) {
      setPlayingId(songId);
      setActiveUri(uri);
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.status === 'ENDED' && playingId) {
        const currentIndex = filteredSongs.findIndex((s: any) => s.id === playingId);
        if (currentIndex !== -1 && currentIndex < filteredSongs.length - 1) {
          const nextSong = filteredSongs[currentIndex + 1];
          if (selectedSongs.length === 0) {
            handlePlaySong(nextSong.id, currentIndex + 1);
          }
        } else {
          setPlayingId(null);
        }
      }
    } catch (e) {}
  };

  const playerHtml = activeUri ? `
    <!DOCTYPE html>
    <html><body>
      <audio id="audio" src="${activeUri}" autoplay></audio>
      <script>
        const audio = document.getElementById('audio');
        audio.onended = () => window.ReactNativeWebView.postMessage(JSON.stringify({ status: 'ENDED' }));
        audio.onerror = () => window.ReactNativeWebView.postMessage(JSON.stringify({ status: 'ERROR' }));
      </script>
    </body></html>
  ` : '';

  const webViewSource = useMemo(() => ({ html: playerHtml }), [playerHtml]);

  const renderItem = ({ item, index }: any) => {
    const status = downloadStatus[item.id];
    const isPlaying = playingId === item.id;
    const isSelected = selectedSongs.includes(item.id);

    return (
      <TouchableOpacity 
        style={[
          styles.songRow, 
          { borderBottomColor: currentColors.card },
          isSelected && { backgroundColor: currentColors.card } 
        ]} 
        onLongPress={() => handleLongPress(item.id)}
        onPress={() => {
          if (selectedSongs.length > 0) {
            toggleSelection(item.id);
          } else {
            handlePlaySong(item.id, index);
          }
        }}
      >
        <Text style={[styles.songTitle, { color: currentColors.text }, isPlaying && { color: currentColors.accent }]}>
          {index + 1}. {item.title}
        </Text>
        
        {isSelected ? (
          <Ionicons name="checkmark-circle" size={24} color={currentColors.accent} />
        ) : isPlaying ? (
          <Ionicons name="stop-circle-outline" size={24} color={currentColors.accent} />
        ) : status?.isDownloaded ? (
          <Text style={[styles.downloadedText, { color: currentColors.secondaryText }]}>downloaded</Text>
        ) : status?.isDownloading ? (
          <View style={[styles.progressCircle, { borderColor: currentColors.accent }]}>
            <Text style={[styles.progressText, { color: currentColors.text }]}>
              {Math.round((status.progress || 0) * 100)}%
            </Text>
          </View>
        ) : (
          <TouchableOpacity onPress={() => {
            if (selectedSongs.length === 0) downloadSong(item);
          }}>
            <Ionicons name="download-outline" size={24} color={status?.error ? 'red' : currentColors.icon} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <ScreenHeader showHomeButton title="Download All Music" onHomePress={() => navigation.goBack()} />
      
      {selectedSongs.length > 0 ? (
        <View style={[styles.selectionBar, { backgroundColor: currentColors.card }]}>
          <TouchableOpacity onPress={() => setSelectedSongs([])} style={styles.selectionBarIcon}>
            <Ionicons name="close" size={24} color={currentColors.text} />
          </TouchableOpacity>
          <Text style={[styles.selectionText, { color: currentColors.text }]}>
            {selectedSongs.length} selected
          </Text>
          <TouchableOpacity onPress={handleDeleteSelected} style={styles.selectionBarIcon}>
            <Ionicons name="trash" size={24} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.searchContainer, { backgroundColor: currentColors.card }]}>
          <Ionicons name="search" size={20} color={currentColors.secondaryText} />
          <TextInput 
            style={[styles.searchInput, { color: currentColors.text }]}
            placeholder="Search by title or number..."
            placeholderTextColor={currentColors.secondaryText}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      )}

      {selectedSongs.length === 0 && (
        <TouchableOpacity 
          style={[styles.downloadAllHeader, { borderBottomColor: currentColors.card }]} 
          onPress={handleDownloadAll} 
          disabled={isDownloadingAll || isAllDownloaded}
        >
          <Text style={[styles.downloadAllText, { color: currentColors.text }]}>
            {isDownloadingAll 
              ? "Downloading in progress..." 
              : isAllDownloaded
                ? "All songs downloaded"
                : `Click here to download all music (${downloadedCount}/${totalSongs})`}
          </Text>
          
          {isAllDownloaded ? (
            <Ionicons name="checkmark-circle" size={24} color={currentColors.accent} />
          ) : (
            !isDownloadingAll && <Ionicons name="download-outline" size={24} color={currentColors.icon} />
          )}
        </TouchableOpacity>
      )}

      <FlatList
        data={filteredSongs}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {activeUri && (
        <WebView
          ref={webViewRef}
          source={webViewSource}
          onMessage={handleMessage}
          style={{ width: 0, height: 0, opacity: 0 }}
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback={true}
          originWhitelist={['*']}
          allowFileAccess={true}
          allowFileAccessFromFileURLs={true}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', margin: 16, borderRadius: 8, paddingHorizontal: 12, height: 40 },
  searchInput: { flex: 1, marginLeft: 8 },
  selectionBar: { flexDirection: 'row', alignItems: 'center', margin: 16, borderRadius: 8, height: 40, justifyContent: 'space-between' },
  selectionBarIcon: { paddingHorizontal: 12, height: '100%', justifyContent: 'center' },
  selectionText: { fontSize: 16, fontWeight: 'bold' },
  downloadAllHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  downloadAllText: { fontSize: 16, fontWeight: 'bold' },
  songRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1 },
  songTitle: { fontSize: 14, flex: 1, paddingRight: 10 },
  downloadedText: { fontSize: 12 },
  progressCircle: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  progressText: { fontSize: 9, fontWeight: 'bold' },
});