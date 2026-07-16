import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { Ionicons } from "@expo/vector-icons";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const QUICK_EMOJIS = ["😀", "😂", "❤️", "👍", "🙏", "😢", "🔥", "🎉"];

interface Props {
  onSend: (message: string) => void;
  onSendImage?: (uri: string) => void;
  onSendAudio?: (uri: string) => void;
  onTypingStart?: () => void;
  onTypingStop?: () => void;
  editingText?: string | null;
  onSubmitEdit?: (text: string) => void;
  onCancelEdit?: () => void;
}

const formatDuration = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

export default function MessageInput({
  onSend,
  onSendImage,
  onSendAudio,
  onTypingStart,
  onTypingStop,
  editingText,
  onSubmitEdit,
  onCancelEdit,
}: Props) {
  const [message, setMessage] = useState("");
  const [showEmojis, setShowEmojis] = useState(false);
  const { colors } = useAppStyles();
  const styles = createStyles(colors);
  const typingRef = useRef(false);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isEditing = editingText != null;

  useEffect(() => {
    if (editingText != null) setMessage(editingText);
  }, [editingText]);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  const handleChange = (text: string) => {
    setMessage(text);

    if (!onTypingStart || !onTypingStop) return;

    if (!typingRef.current) {
      typingRef.current = true;
      onTypingStart();
    }

    if (stopTimer.current) clearTimeout(stopTimer.current);

    stopTimer.current = setTimeout(() => {
      typingRef.current = false;
      onTypingStop();
    }, 1500);
  };

  const handleSend = () => {
    const text = message.trim();

    if (!text) return;

    if (stopTimer.current) clearTimeout(stopTimer.current);

    if (typingRef.current) {
      typingRef.current = false;
      onTypingStop?.();
    }

    if (isEditing) {
      onSubmitEdit?.(text);
    } else {
      onSend(text);
    }

    setMessage("");
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (result.canceled) return;

    onSendImage?.(result.assets[0].uri);
  };

  const startRecording = async () => {
    const permission = await requestRecordingPermissionsAsync();

    if (!permission.granted) return;

    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  const cancelRecording = async () => {
    await recorder.stop();
  };

  const finishRecording = async () => {
    await recorder.stop();

    if (recorder.uri) {
      onSendAudio?.(recorder.uri);
    }
  };

  if (recorderState.isRecording) {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={cancelRecording}>
          <Ionicons name="trash-outline" size={24} color="#DC2626" />
        </TouchableOpacity>

        <View style={styles.recordingRow}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingText}>
            Recording... {formatDuration(recorderState.durationMillis || 0)}
          </Text>
        </View>

        <TouchableOpacity style={styles.send} onPress={finishRecording}>
          <Ionicons name="checkmark" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View>
      {isEditing && (
        <View style={styles.editBanner}>
          <Text style={styles.editBannerText}>Editing message</Text>

          <TouchableOpacity
            onPress={() => {
              setMessage("");
              onCancelEdit?.();
            }}
          >
            <Ionicons name="close" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      )}

      {showEmojis && (
        <View style={styles.emojiRow}>
          {QUICK_EMOJIS.map((emoji) => (
            <TouchableOpacity
              key={emoji}
              onPress={() => setMessage((prev) => prev + emoji)}
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.container}>
        <TouchableOpacity onPress={() => setShowEmojis((prev) => !prev)}>
          <Ionicons
            name={showEmojis ? "close-outline" : "happy-outline"}
            size={24}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={colors.textSecondary}
          value={message}
          onChangeText={handleChange}
          multiline
        />

        <TouchableOpacity onPress={pickImage}>
          <Ionicons name="attach" size={22} color={colors.textSecondary} />
        </TouchableOpacity>

        {message.trim().length > 0 ? (
          <TouchableOpacity style={styles.send} onPress={handleSend}>
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.send} onPress={startRecording}>
            <Ionicons name="mic" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  editBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 15,
    marginTop: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.card,
  },

  editBannerText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontStyle: "italic",
  },

  emojiRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    marginHorizontal: 15,
  },

  emoji: {
    fontSize: 26,
  },

  container: {
    minHeight: 65,
    margin: 15,
    borderRadius: 20,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  input: {
    flex: 1,
    color: colors.text,
    marginHorizontal: 15,
    fontSize: 16,
    maxHeight: 120,
  },

  send: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#7C3AED",
    justifyContent: "center",
    alignItems: "center",
  },

  recordingRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 15,
  },

  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#DC2626",
    marginRight: 10,
  },

  recordingText: {
    color: colors.text,
    fontSize: 15,
  },
});
