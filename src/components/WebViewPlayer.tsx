import React, { useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

export default function WebViewPlayer({ audioUrl, songTitle }: { audioUrl: string, songTitle: string }) {
  const webViewRef = useRef<WebView>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Pure HTML5 Audio Controller injected into the background browser
  const playerHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body>
        <audio id="audio-element" src="${audioUrl}" preload="auto"></audio>
        <script>
          const audio = document.getElementById('audio-element');
          
          audio.onplay = () => window.ReactNativeWebView.postMessage('PLAYING');
          audio.onpause = () => window.ReactNativeWebView.postMessage('PAUSED');
          audio.onended = () => window.ReactNativeWebView.postMessage('ENDED');
          audio.oncanplay = () => window.ReactNativeWebView.postMessage('READY');
        </script>
      </body>
    </html>
  `;

  const handleMessage = (event: any) => {
    const message = event.nativeEvent.data;
    if (message === 'READY') setIsLoading(false);
    if (message === 'PLAYING') setIsPlaying(true);
    if (message === 'PAUSED') setIsPlaying(false);
    if (message === 'ENDED') setIsPlaying(false);
  };

  const togglePlayback = () => {
    if (isPlaying) {
      webViewRef.current?.injectJavaScript(`document.getElementById('audio-element').pause(); true;`);
    } else {
      webViewRef.current?.injectJavaScript(`document.getElementById('audio-element').play(); true;`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{songTitle || "Loading Hymn..."}</Text>

      <WebView
        ref={webViewRef}
        source={{ html: playerHtml }}
        onMessage={handleMessage}
        style={{ width: 0, height: 0, opacity: 0 }}
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback={true}
      />

      <TouchableOpacity style={styles.button} onPress={togglePlayback} disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>{isPlaying ? '⏸ Pause' : '▶ Play'}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#0A192F',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 15,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    minWidth: 150,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});