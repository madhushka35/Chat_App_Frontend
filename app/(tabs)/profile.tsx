import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getProfile, uploadProfileImage } from "@/api/userApi";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { logout } from "@/services/storage";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();

          router.replace("/login");
        },
      },
    ]);
  };

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Permission", "Gallery permission is required.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      // User cancelled
      if (result.canceled) {
        return;
      }

      const imageUri = result.assets[0].uri;

      const response = await uploadProfileImage(imageUri);

      if (response.success) {
        Alert.alert("Success", "Profile image updated.");

        await loadProfile();
      } else {
        Alert.alert("Error", response.message);
      }
    } catch (err: any) {
      console.log(err);

      if (err.response) {
        Alert.alert("Upload Error", err.response.data.message);
      } else {
        Alert.alert("Error", "Image upload failed.");
      }
    }
  };

  const loadProfile = async () => {
    try {
      const response = await getProfile();

      if (response.success) {
        setUser(response.user);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, []),
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cover} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={pickImage}
          activeOpacity={0.8}
          style={styles.avatarWrapper}
        >
          <Image
            source={{
              uri: user?.profile_image
                ? `${process.env.EXPO_PUBLIC_API_URL}${user.profile_image}`
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    user?.full_name || "User",
                  )}&background=7C3AED&color=ffffff&size=256`,
            }}
            style={styles.avatar}
          />

          <View style={styles.camera}>
            <Ionicons name="camera" size={18} color="#fff" />
          </View>
        </TouchableOpacity>

        <Text style={styles.name}>{user?.full_name}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <View style={styles.statusPill}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: user?.is_online ? "#22C55E" : colors.textSecondary },
            ]}
          />
          <Text style={styles.statusText}>
            {user?.is_online ? "Online" : "Offline"}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <ProfileItem
          icon="call-outline"
          title="Mobile"
          value={user?.mobile || "-"}
        />

        <View style={styles.divider} />

        <ProfileItem
          icon="information-circle-outline"
          title="About"
          value={user?.about || "No bio available"}
        />
      </View>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => router.push("/edit-profile")}
      >
        <Ionicons name="create-outline" size={22} color="#fff" />
        <Text style={styles.primaryButtonText}>Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.dangerButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color="#DC2626" />
        <Text style={styles.dangerButtonText}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function ProfileItem({
  icon,
  title,
  value,
}: {
  icon: any;
  title: string;
  value: string;
}) {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <View style={styles.item}>
      <View style={styles.itemIcon}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>

      <View style={{ marginLeft: 15, flex: 1 }}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.itemValue}>{value}</Text>
      </View>
    </View>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },

  cover: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 160,
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },

  header: {
    alignItems: "center",
    marginTop: 60,
    paddingHorizontal: 20,
  },

  avatarWrapper: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: colors.background,
  },

  name: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
    marginTop: 15,
  },

  email: {
    color: colors.textSecondary,
    marginTop: 4,
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginTop: 12,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },

  statusText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },

  card: {
    marginTop: 30,
    marginHorizontal: 20,
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
  },

  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },

  itemTitle: {
    color: colors.textSecondary,
    fontSize: 13,
  },

  itemValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginTop: 3,
  },

  primaryButton: {
    height: 55,
    backgroundColor: colors.primary,
    borderRadius: 16,
    marginTop: 20,
    marginHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
    marginLeft: 10,
    fontSize: 16,
  },

  dangerButton: {
    height: 55,
    backgroundColor: "transparent",
    borderRadius: 16,
    marginTop: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    borderWidth: 1.5,
    borderColor: "#DC2626",
  },

  dangerButtonText: {
    color: "#DC2626",
    fontWeight: "700",
    marginLeft: 10,
    fontSize: 16,
  },

  camera: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.background,
  },
});
