import { getProfile } from "@/api/userApi";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { logout } from "@/services/storage";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Header() {
  const [visible, setVisible] = useState(false);
  const [user, setUser] = useState<any>(null);
  const closeMenu = () => setVisible(false);
  const { theme, colors, toggleTheme } = useAppStyles();
  const styles = createStyles(colors);

  useFocusEffect(
    useCallback(() => {
      getProfile()
        .then((response) => {
          if (response.success) setUser(response.user);
        })
        .catch((err) => console.log(err));
    }, []),
  );

  const avatarUri = user?.profile_image
    ? `${process.env.EXPO_PUBLIC_API_URL}${user.profile_image}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(
        user?.full_name || "User",
      )}&background=7C3AED&color=ffffff&size=256`;

  const goTo = (path: "/(tabs)/profile" | "/(tabs)/settings") => {
    closeMenu();
    router.push(path);
  };

  const handleLogout = () => {
    closeMenu();
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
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
  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      return "Good Morning 🌅";
    }

    if (hour >= 12 && hour < 17) {
      return "Good Afternoon ☀️";
    }

    if (hour >= 17 && hour < 21) {
      return "Good Evening 🌇";
    }

    return "Good Night 🌙";
  };

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Image
          source={{
            uri: avatarUri,
          }}
          style={styles.avatar}
        />

        <View>
          <View style={styles.row}>
            <Text style={styles.name}>ChatVase</Text>
            <View style={styles.onlineDot} />
          </View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.notification}
        onPress={() => setVisible(true)}
      >
        <FontAwesome6 name="ellipsis-vertical" size={22} color={colors.text} />
      </TouchableOpacity>

      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <View style={styles.menu}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => goTo("/(tabs)/profile")}
            >
              <Text style={styles.menuText}>👤 Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                closeMenu();
                toggleTheme();
              }}
              style={styles.menuItem}
            >
              <Text style={styles.menuText}>
                🎨 Switch to {theme === "dark" ? "Light" : "Dark"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => goTo("/(tabs)/settings")}
            >
              <Text style={styles.menuText}>⚙️ Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
              <Text style={styles.menuText}>🚪 Logout</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const createStyles = (colors: typeof Colors.dark) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 15,
      marginBottom: 25,
    },

    left: {
      flexDirection: "row",
      alignItems: "center",
    },

    avatar: {
      width: 60,
      height: 60,
      borderRadius: 30,
      borderWidth: 2,
      borderColor: "#7C3AED",
    },

    greeting: {
      color: colors.textSecondary,
      marginLeft: 15,
    },

    row: {
      flexDirection: "row",
      alignItems: "center",
      marginLeft: 15,
    },

    name: {
      color: colors.text,
      fontSize: 22,
      fontWeight: "700",
    },

    onlineDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: "#22C55E",
      marginLeft: 10,
    },

    notification: {
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: "center",
      alignItems: "center",
    },

    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.25)",
    },

    menu: {
      position: "absolute",
      top: 80,
      right: 20,

      width: 180,

      backgroundColor: colors.card,

      borderRadius: 15,

      overflow: "hidden",
    },

    menuItem: {
      paddingVertical: 15,
      paddingHorizontal: 18,
    },

    menuText: {
      color: colors.text,
      fontSize: 16,
    },
  });
