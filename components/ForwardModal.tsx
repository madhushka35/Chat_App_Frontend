import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { getRecentChats } from "@/api/chatApi";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  visible: boolean;
  onClose: () => void;
  onForward: (target: any) => void;
}

export default function ForwardModal({ visible, onClose, onForward }: Props) {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  useEffect(() => {
    if (!visible) return;

    setLoading(true);

    getRecentChats()
      .then((response) => {
        if (response.success) setChats(response.chats);
      })
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, [visible]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <Text style={styles.title}>Forward to...</Text>

            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator
              color={colors.primary}
              style={{ marginVertical: 30 }}
            />
          ) : (
            <FlatList
              data={chats}
              keyExtractor={(item) => item.chat_id.toString()}
              ListEmptyComponent={
                <Text style={styles.empty}>No chats to forward to yet.</Text>
              }
              renderItem={({ item }) => {
                const isGroup = item.chat_type === "group";

                return (
                  <TouchableOpacity
                    style={styles.row}
                    activeOpacity={0.8}
                    onPress={() => onForward(item)}
                  >
                    {isGroup ? (
                      <View style={styles.groupAvatar}>
                        <Ionicons name="people" size={20} color="#fff" />
                      </View>
                    ) : (
                      <Image
                        source={{
                          uri: item.chat_image
                            ? `${process.env.EXPO_PUBLIC_API_URL}${item.chat_image}`
                            : `https://i.pravatar.cc/150?u=${item.other_user_id}`,
                        }}
                        style={styles.avatar}
                      />
                    )}

                    <Text style={styles.name}>{item.chat_title}</Text>
                  </TouchableOpacity>
                );
              }}
            />
          )}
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
      maxHeight: "70%",
      padding: 20,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 15,
    },

    title: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "700",
    },

    empty: {
      color: colors.textSecondary,
      textAlign: "center",
      marginVertical: 30,
    },

    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
    },

    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
    },

    groupAvatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },

    name: {
      marginLeft: 15,
      color: colors.text,
      fontSize: 16,
      fontWeight: "600",
    },
  });
