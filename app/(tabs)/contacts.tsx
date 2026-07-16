import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { createChat } from "@/api/chatApi";
import { blockUser, getAllUsers } from "@/api/userApi";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { cacheUsers } from "@/services/userCache";
import { addSocketListener } from "@/services/websocket";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, router } from "expo-router";

export default function Contacts() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [startingId, setStartingId] = useState<number | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<Record<number, boolean>>({});
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  const loadUsers = async () => {
    try {
      const response = await getAllUsers();

      if (response.success) {
        setUsers(response.users);
        cacheUsers(response.users);
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Failed to load contacts.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, []),
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  useEffect(() => {
    return addSocketListener((data) => {
      if (data.type === "presence") {
        setOnlineUsers((prev) => ({
          ...prev,
          [data.userId]: data.is_online,
        }));
      }
    });
  }, []);

  const handleBlock = (user: any) => {
    Alert.alert(
      `Block ${user.full_name}?`,
      "They will be removed from your contacts and won't be able to message you.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Block",
          style: "destructive",
          onPress: async () => {
            try {
              await blockUser(user.user_id);
              loadUsers();
            } catch (err) {
              console.log(err);
              Alert.alert("Error", "Could not block user.");
            }
          },
        },
      ],
    );
  };

  const openChat = async (user: any) => {
    try {
      setStartingId(user.user_id);

      const response = await createChat(user.user_id);

      if (response.success) {
        router.push({
          pathname: "/(chat)/chat",
          params: {
            id: user.user_id,
            name: user.full_name,
            image: user.profile_image || "",
          },
        });
      } else {
        Alert.alert("Error", response.message || "Could not start chat.");
      }
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Could not start chat.");
    } finally {
      setStartingId(null);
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
        <Text style={styles.title}>Contacts</Text>

        <TouchableOpacity
          style={styles.newGroupButton}
          onPress={() => router.push("/create-group")}
        >
          <Ionicons name="people" size={18} color="#fff" />
          <Text style={styles.newGroupText}>New Group</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.user_id.toString()}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No other users yet.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            activeOpacity={0.8}
            disabled={startingId === item.user_id}
            onPress={() => openChat(item)}
            onLongPress={() => handleBlock(item)}
          >
            <View>
              <Image
                source={{
                  uri: item.profile_image
                    ? `${process.env.EXPO_PUBLIC_API_URL}${item.profile_image}`
                    : `https://i.pravatar.cc/150?u=${item.user_id}`,
                }}
                style={styles.avatar}
              />

              {(onlineUsers[item.user_id] ?? item.is_online === 1) && (
                <View style={styles.online} />
              )}
            </View>

            <View style={styles.info}>
              <Text style={styles.name}>{item.full_name}</Text>
              <Text numberOfLines={1} style={styles.about}>
                {item.about || item.mobile || "Hey there! I'm using ChatVase"}
              </Text>
            </View>

            {startingId === item.user_id && (
              <ActivityIndicator color={colors.primary} />
            )}
          </TouchableOpacity>
        )}
      />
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
      fontSize: 28,
      fontWeight: "700",
    },

    newGroupButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.primary,
      borderRadius: 20,
      paddingVertical: 8,
      paddingHorizontal: 14,
    },

    newGroupText: {
      color: "#fff",
      fontWeight: "600",
      fontSize: 13,
      marginLeft: 6,
    },

    empty: {
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: 40,
    },

    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
    },

    avatar: {
      width: 55,
      height: 55,
      borderRadius: 28,
    },

    online: {
      position: "absolute",
      bottom: 2,
      right: 2,
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: "#22C55E",
      borderWidth: 2,
      borderColor: colors.background,
    },

    info: {
      flex: 1,
      marginLeft: 15,
    },

    name: {
      color: colors.text,
      fontSize: 17,
      fontWeight: "700",
    },

    about: {
      color: colors.textSecondary,
      marginTop: 3,
      fontSize: 13,
    },
  });
