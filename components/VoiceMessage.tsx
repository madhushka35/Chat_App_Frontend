import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  uri: string;
  mine: boolean;
}

const formatTime = (seconds: number) => {
  if (!isFinite(seconds) || seconds < 0) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${minutes}:${secs.toString().padStart(2, "0")}`;
};

export default function VoiceMessage({ uri, mine }: Props) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  const togglePlay = () => {
    if (status.playing) {
      player.pause();
      return;
    }

    if (status.duration > 0 && status.currentTime >= status.duration) {
      player.seekTo(0);
    }

    player.play();
  };

  const progress = status.duration > 0 ? status.currentTime / status.duration : 0;
  const tintColor = mine ? "#fff" : colors.primary;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={togglePlay}
      activeOpacity={0.8}
    >
      <Ionicons
        name={status.playing ? "pause-circle" : "play-circle"}
        size={36}
        color={tintColor}
      />

      <View
        style={[
          styles.barTrack,
          { backgroundColor: mine ? "rgba(255,255,255,0.3)" : colors.border },
        ]}
      >
        <View
          style={[
            styles.barFill,
            { width: `${progress * 100}%`, backgroundColor: tintColor },
          ]}
        />
      </View>

      <Text style={[styles.time, { color: mine ? "#fff" : colors.textSecondary }]}>
        {formatTime(status.playing ? status.currentTime : status.duration)}
      </Text>
    </TouchableOpacity>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 180,
  },

  barTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 10,
    overflow: "hidden",
  },

  barFill: {
    height: 4,
    borderRadius: 2,
  },

  time: {
    fontSize: 12,
    minWidth: 34,
  },
});
