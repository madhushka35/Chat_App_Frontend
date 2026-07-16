import Colors from "@/constants/colors";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import useAppStyles from "@/hooks/useAppStyles";
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import VoiceMessage from "./VoiceMessage";

interface Reaction {
  user_id: number;
  emoji: string;
}

const FONT_MULTIPLIERS = {
  small: 0.9,
  medium: 1,
  large: 1.15,
};

interface Props {
  message: string;
  mine: boolean;
  time: string;
  status?: number;
  messageType?: string;
  senderName?: string;
  showTicks?: boolean;
  onLongPress?: () => void;
  reactions?: Reaction[];
  isEdited?: boolean;
  currentUserId?: number;
  onToggleReaction?: (emoji: string) => void;
}

export default function MessageBubble({
  message,
  mine,
  time,
  status = 1,
  messageType = "text",
  senderName,
  showTicks = true,
  onLongPress,
  reactions = [],
  isEdited = false,
  currentUserId,
  onToggleReaction,
}: Props) {
  const { colors } = useAppStyles();
  const { fontSize } = useAppSettings();
  const styles = createStyles(colors);
  const isImage = messageType === "image";
  const isAudio = messageType === "audio";
  const messageFontSize = 16 * FONT_MULTIPLIERS[fontSize];

  const groupedReactions = reactions.reduce<Record<string, number[]>>(
    (acc, r) => {
      acc[r.emoji] = acc[r.emoji] || [];
      acc[r.emoji].push(r.user_id);
      return acc;
    },
    {},
  );

  return (
    <Pressable
      onLongPress={onLongPress}
      style={[
        styles.container,
        mine ? styles.mine : styles.other,
        isImage && styles.imageContainer,
      ]}
    >
      {!mine && senderName && (
        <Text style={styles.senderName}>{senderName}</Text>
      )}

      {isImage ? (
        <Image source={{ uri: message }} style={styles.image} />
      ) : isAudio ? (
        <VoiceMessage uri={message} mine={mine} />
      ) : (
        <Text
          style={[
            styles.message,
            { fontSize: messageFontSize },
            !mine && { color: colors.text },
          ]}
        >
          {message}
        </Text>
      )}

      <View style={styles.footer}>
        {isEdited && <Text style={styles.edited}>Edited</Text>}

        <Text
          style={[
            styles.time,
            isImage && { color: "#fff" },
          ]}
        >
          {time}
        </Text>

        {mine && showTicks && (
          <Text style={styles.tick}>
            {status === 1 ? "✓" : status === 2 ? "✓✓" : "✓✓"}
          </Text>
        )}
      </View>

      {Object.keys(groupedReactions).length > 0 && (
        <View style={styles.reactionsRow}>
          {Object.entries(groupedReactions).map(([emoji, userIds]) => (
            <TouchableOpacity
              key={emoji}
              style={[
                styles.reactionPill,
                currentUserId != null &&
                  userIds.includes(currentUserId) &&
                  styles.reactionPillMine,
              ]}
              onPress={() => onToggleReaction?.(emoji)}
            >
              <Text style={styles.reactionText}>
                {emoji} {userIds.length > 1 ? userIds.length : ""}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </Pressable>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    maxWidth: "78%",
    padding: 15,
    borderRadius: 22,
    marginVertical: 8,
  },

  mine: {
    backgroundColor: "#7C3AED",
    alignSelf: "flex-end",
    borderBottomRightRadius: 6,
  },

  other: {
    backgroundColor: colors.card,
    alignSelf: "flex-start",
    borderBottomLeftRadius: 6,
  },

  imageContainer: {
    padding: 6,
  },

  image: {
    width: 220,
    height: 220,
    borderRadius: 16,
  },

  senderName: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 13,
    marginBottom: 4,
  },

  message: {
    color: "#fff",
    fontSize: 16,
    lineHeight: 22,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 6,
  },

  time: {
    fontSize: 11,
    color: "#ddd",
  },

  tick: {
    marginLeft: 6,
    fontSize: 11,
    color: "#22C55E",
  },

  edited: {
    fontSize: 11,
    color: "#ddd",
    fontStyle: "italic",
    marginRight: 6,
  },

  reactionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
    gap: 6,
  },

  reactionPill: {
    backgroundColor: "rgba(0,0,0,0.15)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },

  reactionPillMine: {
    borderWidth: 1,
    borderColor: colors.primary,
  },

  reactionText: {
    fontSize: 13,
    color: "#fff",
  },
});
