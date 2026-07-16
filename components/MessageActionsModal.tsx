import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

interface Props {
  visible: boolean;
  onClose: () => void;
  onReact: (emoji: string) => void;
  canCopy: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onCopy: () => void;
  onEdit: () => void;
  onForward: () => void;
  onDelete: () => void;
}

export default function MessageActionsModal({
  visible,
  onClose,
  onReact,
  canCopy,
  canEdit,
  canDelete,
  onCopy,
  onEdit,
  onForward,
  onDelete,
}: Props) {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  const run = (action: () => void) => {
    onClose();
    action();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.reactionRow}>
            {QUICK_REACTIONS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                onPress={() => run(() => onReact(emoji))}
              >
                <Text style={styles.reactionEmoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {canCopy && (
            <TouchableOpacity style={styles.row} onPress={() => run(onCopy)}>
              <Text style={styles.rowText}>Copy</Text>
            </TouchableOpacity>
          )}

          {canEdit && (
            <TouchableOpacity style={styles.row} onPress={() => run(onEdit)}>
              <Text style={styles.rowText}>Edit</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.row} onPress={() => run(onForward)}>
            <Text style={styles.rowText}>Forward</Text>
          </TouchableOpacity>

          {canDelete && (
            <TouchableOpacity style={styles.row} onPress={() => run(onDelete)}>
              <Text style={[styles.rowText, styles.destructive]}>Delete</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.row} onPress={onClose}>
            <Text style={styles.rowText}>Cancel</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const createStyles = (colors: typeof Colors.dark) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.4)",
      justifyContent: "flex-end",
    },

    sheet: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
    },

    reactionRow: {
      flexDirection: "row",
      justifyContent: "space-around",
      marginBottom: 15,
    },

    reactionEmoji: {
      fontSize: 30,
    },

    row: {
      paddingVertical: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.card,
    },

    rowText: {
      fontSize: 16,
      color: colors.text,
    },

    destructive: {
      color: "#DC2626",
    },
  });
