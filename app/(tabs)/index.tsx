import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";

import ChatCard from "@/components/chat-card";
import FloatingButton from "@/components/floatingbutton";
import Header from "@/components/header";
import SearchBar from "@/components/searchbar";
import StoryCard from "@/components/storycard";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { useCallback, useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { router, useFocusEffect } from "expo-router";

import { getRecentChats } from "@/api/chatApi";
import { cacheUsers } from "@/services/userCache";
import { getUser } from "@/services/storage";
import { addSocketListener, connectSocket } from "@/services/websocket";

const formatTime = (value: string | null) => {
  if (!value) return "";

  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getMessagePreview = (item: any) => {
  if (item.message_type === "image") return "📷 Photo";
  if (item.message_type === "audio") return "🎤 Voice message";
  return item.message || "Say Hi 👋";
};

export default function Home() {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [onlineUsers, setOnlineUsers] = useState<Record<number, boolean>>({});
  const [typingUsers, setTypingUsers] = useState<Record<number, boolean>>({});
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  const loadChats = async () => {
    try {
      const response = await getRecentChats();

      if (response.success) {
        setChats(response.chats);

        cacheUsers(
          response.chats
            .filter((c: any) => c.chat_type === "private")
            .map((c: any) => ({
              user_id: c.other_user_id,
              full_name: c.chat_title,
              profile_image: c.chat_image,
            })),
        );
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to load chats.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const initialize = async () => {
    const user = await getUser();

    connectSocket(user.user_id);

    return addSocketListener((data) => {
      if (data.type === "home_refresh") {
        loadChats();
      }

      if (data.type === "presence") {
        setOnlineUsers((prev) => ({
          ...prev,
          [data.userId]: data.is_online,
        }));
      }

      if (data.type === "typing") {
        setTypingUsers((prev) => ({ ...prev, [data.sender]: true }));
      }

      if (data.type === "stop_typing" || data.type === "chat") {
        setTypingUsers((prev) => ({ ...prev, [data.sender]: false }));
      }
    });
  };

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    initialize().then((unsub) => {
      unsubscribe = unsub;
    });

    return () => unsubscribe?.();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadChats();
    }, []),
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadChats();
  };

  const openChat = (item: any) =>
    router.push(
      item.chat_type === "group"
        ? {
            pathname: "/(chat)/chat",
            params: {
              mode: "group",
              chatId: item.chat_id,
              name: item.chat_title,
            },
          }
        : {
            pathname: "/(chat)/chat",
            params: {
              id: item.other_user_id,
              name: item.chat_title,
              image: item.chat_image || "",
            },
          },
    );

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const activeNow = chats.filter(
    (item) =>
      item.chat_type === "private" &&
      (onlineUsers[item.other_user_id] ?? item.is_online === 1),
  );

  const filteredChats = chats.filter((item) =>
    item.chat_title?.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header />

      <SearchBar value={search} onChangeText={setSearch} />

      {activeNow.length > 0 && (
        <>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              color: colors.text,
              marginBottom: 15,
            }}
          >
            Active Now
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 25 }}
          >
            {activeNow.map((item) => (
              <StoryCard
                key={item.chat_id}
                id={item.other_user_id}
                name={item.chat_title}
                image={
                  item.chat_image
                    ? `${process.env.EXPO_PUBLIC_API_URL}${item.chat_image}`
                    : `https://i.pravatar.cc/150?u=${item.other_user_id}`
                }
                online={true}
                onPress={() => openChat(item)}
              />
            ))}
          </ScrollView>
        </>
      )}

      <Text style={styles.title}>Recent Chats</Text>

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item.chat_id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          search.trim().length > 0 ? (
            <Text style={styles.empty}>No chats match "{search}"</Text>
          ) : null
        }
        renderItem={({ item }) => {
          const isGroup = item.chat_type === "group";

          return (
            <ChatCard
              id={item.chat_id}
              name={item.chat_title}
              message={getMessagePreview(item)}
              time={formatTime(item.created_at)}
              unread={item.unread_count || 0}
              typing={!isGroup && !!typingUsers[item.other_user_id]}
              online={
                !isGroup &&
                (onlineUsers[item.other_user_id] ?? item.is_online === 1)
              }
              isGroup={isGroup}
              image={
                isGroup
                  ? undefined
                  : item.chat_image
                    ? `${process.env.EXPO_PUBLIC_API_URL}${item.chat_image}`
                    : `https://i.pravatar.cc/150?u=${item.other_user_id}`
              }
              onPress={() => openChat(item)}
            />
          );
        }}
        showsVerticalScrollIndicator={false}
      />

      <FloatingButton onPress={() => router.push("/(tabs)/contacts")} />
    </SafeAreaView>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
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

  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
  },

  empty: {
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 30,
  },
});
