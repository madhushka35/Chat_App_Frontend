import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getBlockedUsers, unblockUser } from "@/api/userApi";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { useFocusEffect } from "expo-router";

export default function BlockedUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  const loadUsers = async () => {
    try {
      const response = await getBlockedUsers();

      if (response.success) setUsers(response.users);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, []),
  );

  const handleUnblock = async (userId: number) => {
    try {
      await unblockUser(userId);
      setUsers((prev) => prev.filter((u) => u.user_id !== userId));
    } catch (err) {
      console.log(err);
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
      <Text style={styles.title}>Blocked Users</Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item.user_id.toString()}
        ListEmptyComponent={
          <Text style={styles.empty}>You haven't blocked anyone.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image
              source={{
                uri: item.profile_image
                  ? `${process.env.EXPO_PUBLIC_API_URL}${item.profile_image}`
                  : `https://i.pravatar.cc/150?u=${item.user_id}`,
              }}
              style={styles.avatar}
            />

            <Text style={styles.name}>{item.full_name}</Text>

            <TouchableOpacity
              style={styles.unblockButton}
              onPress={() => handleUnblock(item.user_id)}
            >
              <Text style={styles.unblockText}>Unblock</Text>
            </TouchableOpacity>
          </View>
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

    title: {
      color: colors.text,
      fontSize: 28,
      fontWeight: "700",
      marginTop: 10,
      marginBottom: 20,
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
      width: 50,
      height: 50,
      borderRadius: 25,
    },

    name: {
      flex: 1,
      marginLeft: 15,
      color: colors.text,
      fontSize: 16,
      fontWeight: "600",
    },

    unblockButton: {
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 6,
      paddingHorizontal: 14,
    },

    unblockText: {
      color: colors.primary,
      fontWeight: "600",
      fontSize: 13,
    },
  });
