import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { createGroupChat } from "@/api/chatApi";
import { getAllUsers } from "@/api/userApi";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export default function CreateGroup() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  useEffect(() => {
    getAllUsers()
      .then((response) => {
        if (response.success) setUsers(response.users);
      })
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  const toggleUser = (userId: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert("Validation", "Please enter a group name.");
      return;
    }

    if (selected.size === 0) {
      Alert.alert("Validation", "Select at least one member.");
      return;
    }

    try {
      setCreating(true);

      const response = await createGroupChat(name.trim(), Array.from(selected));

      if (response.success) {
        router.replace({
          pathname: "/(chat)/chat",
          params: {
            mode: "group",
            chatId: response.chatId,
            name: name.trim(),
          },
        });
      } else {
        Alert.alert("Error", response.message || "Could not create group.");
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Could not create group.");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <Text style={styles.title}>New Group</Text>

        <View style={{ width: 24 }} />
      </View>

      <TextInput
        style={styles.nameInput}
        placeholder="Group name"
        placeholderTextColor={colors.textSecondary}
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.subtitle}>
        {selected.size} member{selected.size === 1 ? "" : "s"} selected
      </Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item.user_id.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isSelected = selected.has(item.user_id);

          return (
            <TouchableOpacity
              style={styles.row}
              activeOpacity={0.8}
              onPress={() => toggleUser(item.user_id)}
            >
              <Image
                source={{
                  uri: item.profile_image
                    ? `${process.env.EXPO_PUBLIC_API_URL}${item.profile_image}`
                    : `https://i.pravatar.cc/150?u=${item.user_id}`,
                }}
                style={styles.avatar}
              />

              <Text style={styles.name}>{item.full_name}</Text>

              <View
                style={[styles.checkbox, isSelected && styles.checkboxOn]}
              >
                {isSelected && (
                  <Ionicons name="checkmark" size={16} color="#fff" />
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity
        style={styles.createButton}
        onPress={handleCreate}
        disabled={creating}
      >
        {creating ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.createButtonText}>Create Group</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const createStyles = (colors: typeof Colors.dark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 20,
    },

    loading: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 10,
      marginBottom: 20,
    },

    title: {
      color: colors.text,
      fontSize: 20,
      fontWeight: "700",
    },

    nameInput: {
      backgroundColor: colors.card,
      borderRadius: 14,
      paddingHorizontal: 16,
      height: 50,
      color: colors.text,
      fontSize: 16,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },

    subtitle: {
      color: colors.textSecondary,
      marginBottom: 10,
      fontSize: 13,
    },

    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
    },

    avatar: {
      width: 46,
      height: 46,
      borderRadius: 23,
    },

    name: {
      flex: 1,
      marginLeft: 15,
      color: colors.text,
      fontSize: 16,
      fontWeight: "600",
    },

    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },

    checkboxOn: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    createButton: {
      height: 55,
      backgroundColor: colors.primary,
      borderRadius: 16,
      justifyContent: "center",
      alignItems: "center",
      marginVertical: 15,
    },

    createButtonText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 16,
    },
  });
