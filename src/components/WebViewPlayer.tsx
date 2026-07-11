import React, { useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import Slider from '@react-native-community/slider';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

type PlayerProps = {
  audioUrl: string;
  songTitle: string;
  themeColors: {
    card: string;
    text: string;
    accent: string;
    secondaryText: string;
  };
};

export default function WebViewPlayer({ audioUrl, songTitle, themeColors }: PlayerProps) {
  const webViewRef = useRef<WebView>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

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
          
          const sendState = (status) => {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              status: status,
              currentTime: audio.currentTime,
              duration: audio.duration || 0
            }));
          };

          audio.onplay = () => sendState('PLAYING');
          audio.onpause = () => sendState('PAUSED');
          audio.onended = () => sendState('ENDED');
          audio.oncanplay = () => sendState('READY');
          
          audio.ontimeupdate = () => sendState(isPlaying ? 'PLAYING' : 'UPDATE');
          audio.onloadedmetadata = () => sendState('UPDATE');
        </script>
      </body>
    </html>
  `;

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      setPosition(data.currentTime);
      setDuration(data.duration);

      if (data.status === 'READY') setIsLoading(false);
      if (data.status === 'PLAYING') setIsPlaying(true);
      if (data.status === 'PAUSED' || data.status === 'ENDED') setIsPlaying(false);
    } catch (error) {
      console.log("Error parsing webview message:", error);
    }
  };

  const togglePlayback = () => {
    if (isPlaying) {
      webViewRef.current?.injectJavaScript(`document.getElementById('audio-element').pause(); true;`);
    } else {
      webViewRef.current?.injectJavaScript(`document.getElementById('audio-element').play(); true;`);
    }
  };

  const skipBackward = () => {
    webViewRef.current?.injectJavaScript(`
      var aud = document.getElementById('audio-element');
      aud.currentTime = Math.max(0, aud.currentTime - 10);
      true;
    `);
  };

  const skipForward = () => {
    webViewRef.current?.injectJavaScript(`
      var aud = document.getElementById('audio-element');
      aud.currentTime = Math.min(aud.duration, aud.currentTime + 10);
      true;
    `);
  };

  const handleSliderComplete = (value: number) => {
    webViewRef.current?.injectJavaScript(`
      document.getElementById('audio-element').currentTime = ${value};
      true;
    `);
    setPosition(value);
  };

  const formatTime = (secondsValue: number) => {
    if (isNaN(secondsValue) || secondsValue === Infinity) return "0:00";
    const totalSeconds = Math.floor(secondsValue || 0);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.card }]}>
      <Text style={[styles.title, { color: themeColors.text }]} numberOfLines={1}>
        {songTitle || "Loading Hymn..."}
      </Text>

      <WebView
        ref={webViewRef}
        source={{ html: playerHtml }}
        onMessage={handleMessage}
        style={{ width: 0, height: 0, opacity: 0 }} 
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback={true}
      />

      {/* DRAGGABLE SLIDER ROW */}
      <View style={styles.sliderRow}>
        <Text style={[styles.timeText, { color: themeColors.secondaryText }]}>{formatTime(position)}</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={duration || 1}
          value={position}
          onSlidingComplete={handleSliderComplete}
          minimumTrackTintColor={themeColors.text}
          maximumTrackTintColor={themeColors.secondaryText}
          thumbTintColor={themeColors.text}
        />
        <Text style={[styles.timeText, { color: themeColors.secondaryText }]}>{formatTime(duration)}</Text>
      </View>

      {/* 10-SECOND SKIP & PLAY CONTROLS */}
      <View style={styles.controlsRow}>
        <TouchableOpacity onPress={skipBackward} style={styles.controlButton} disabled={isLoading}>
          <MaterialIcons name="replay-10" size={38} color={isLoading ? themeColors.secondaryText : themeColors.text} />
        </TouchableOpacity>

        <TouchableOpacity onPress={togglePlayback} style={styles.playPauseButton} disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator size="large" color={themeColors.accent} style={{ margin: 14 }} />
          ) : (
            <Ionicons name={isPlaying ? "pause-circle" : "play-circle"} size={68} color={themeColors.accent} />
          )}
          <Text style={[styles.playText, { color: themeColors.text }]}>
             {isPlaying ? 'Pause' : 'Play'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={skipForward} style={styles.controlButton} disabled={isLoading}>
          <MaterialIcons name="forward-10" size={38} color={isLoading ? themeColors.secondaryText : themeColors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 30,
    alignItems: 'center',
    width: '100%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  title: {
    fontSize: 16,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 12,
  },
  timeText: {
    fontSize: 12,
    minWidth: 35,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 30,
  },
  controlButton: {
    padding: 8,
    marginTop: -20, // aligns skip buttons better with the large play circle
  },
  playPauseButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  playText: {
    fontSize: 12,
    marginTop: -4,
    fontWeight: '600',
  }
});