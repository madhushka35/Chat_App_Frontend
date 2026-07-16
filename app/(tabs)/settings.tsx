import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { deleteAccount } from "@/api/userApi";
import Colors from "@/constants/colors";
import { FontSize, useAppSettings } from "@/contexts/AppSettingsContext";
import useAppStyles from "@/hooks/useAppStyles";
import { logout } from "@/services/storage";

const WALLPAPERS = [
  { label: "Default", value: null },
  { label: "Slate", value: "#1E293B" },
  { label: "Forest", value: "#14532D" },
  { label: "Wine", value: "#4C0519" },
  { label: "Navy", value: "#172554" },
  { label: "Plum", value: "#3B0764" },
];

const FONT_SIZES: { label: string; value: FontSize }[] = [
  { label: "Small", value: "small" },
  { label: "Medium", value: "medium" },
  { label: "Large", value: "large" },
];

export default function Settings() {
  const { theme, colors, toggleTheme } = useAppStyles();
  const {
    notifEnabled,
    notifPreview,
    wallpaper,
    fontSize,
    setNotifEnabled,
    setNotifPreview,
    setWallpaper,
    setFontSize,
  } = useAppSettings();
  const styles = createStyles(colors);

  const handleLogout = () => {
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

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This permanently deletes your account and messages. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccount();
              await logout();
              router.replace("/login");
            } catch (err) {
              console.log(err);
              Alert.alert("Error", "Could not delete account.");
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        <Text style={styles.sectionLabel}>Appearance</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons
                name={theme === "dark" ? "moon" : "sunny"}
                size={22}
                color={colors.primary}
              />
              <Text style={styles.rowText}>Dark Mode</Text>
            </View>

            <Switch
              value={theme === "dark"}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.stackedRow}>
            <View style={styles.rowLeft}>
              <Ionicons name="image-outline" size={22} color={colors.primary} />
              <Text style={styles.rowText}>Chat Wallpaper</Text>
            </View>

            <View style={styles.swatchRow}>
              {WALLPAPERS.map((w) => (
                <TouchableOpacity
                  key={w.label}
                  onPress={() => setWallpaper(w.value)}
                  style={[
                    styles.swatch,
                    { backgroundColor: w.value || colors.background },
                    wallpaper === w.value && styles.swatchSelected,
                  ]}
                >
                  {wallpaper === w.value && (
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.stackedRow}>
            <View style={styles.rowLeft}>
              <Ionicons name="text-outline" size={22} color={colors.primary} />
              <Text style={styles.rowText}>Font Size</Text>
            </View>

            <View style={styles.segmentRow}>
              {FONT_SIZES.map((f) => (
                <TouchableOpacity
                  key={f.value}
                  onPress={() => setFontSize(f.value)}
                  style={[
                    styles.segment,
                    fontSize === f.value && styles.segmentSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      fontSize === f.value && styles.segmentTextSelected,
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Notifications</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons
                name="notifications-outline"
                size={22}
                color={colors.primary}
              />
              <Text style={styles.rowText}>Enable Notifications</Text>
            </View>

            <Switch
              value={notifEnabled}
              onValueChange={setNotifEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.divider} />

          <View style={[styles.row, !notifEnabled && styles.rowDisabled]}>
            <View style={styles.rowLeft}>
              <Ionicons name="eye-outline" size={22} color={colors.primary} />
              <Text style={styles.rowText}>Show Message Preview</Text>
            </View>

            <Switch
              value={notifPreview}
              onValueChange={setNotifPreview}
              disabled={!notifEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Privacy</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push("/blocked-users")}
          >
            <View style={styles.rowLeft}>
              <Ionicons
                name="ban-outline"
                size={22}
                color={colors.primary}
              />
              <Text style={styles.rowText}>Blocked Users</Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push("/change-password")}
          >
            <View style={styles.rowLeft}>
              <Ionicons
                name="key-outline"
                size={22}
                color={colors.primary}
              />
              <Text style={styles.rowText}>Change Password</Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.row} onPress={handleLogout}>
            <View style={styles.rowLeft}>
              <Ionicons name="log-out-outline" size={22} color={colors.primary} />
              <Text style={styles.rowText}>Logout</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>Danger Zone</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={handleDeleteAccount}>
            <View style={styles.rowLeft}>
              <Ionicons name="trash-outline" size={22} color="#DC2626" />
              <Text style={[styles.rowText, styles.dangerText]}>
                Delete Account
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: typeof Colors.dark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 20,
    },

    title: {
      color: colors.text,
      fontSize: 28,
      fontWeight: "700",
      marginTop: 10,
      marginBottom: 25,
    },

    sectionLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      textTransform: "uppercase",
      marginBottom: 8,
      marginTop: 4,
    },

    card: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 8,
      marginBottom: 24,
    },

    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 12,
      paddingHorizontal: 12,
    },

    rowDisabled: {
      opacity: 0.5,
    },

    stackedRow: {
      paddingVertical: 12,
      paddingHorizontal: 12,
    },

    rowLeft: {
      flexDirection: "row",
      alignItems: "center",
    },

    rowText: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "600",
      marginLeft: 15,
    },

    dangerText: {
      color: "#DC2626",
    },

    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginHorizontal: 12,
    },

    swatchRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginTop: 12,
      gap: 10,
    },

    swatch: {
      width: 34,
      height: 34,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },

    swatchSelected: {
      borderWidth: 2,
      borderColor: colors.primary,
    },

    segmentRow: {
      flexDirection: "row",
      backgroundColor: colors.background,
      borderRadius: 12,
      marginTop: 12,
      padding: 4,
    },

    segment: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 10,
      alignItems: "center",
    },

    segmentSelected: {
      backgroundColor: colors.primary,
    },

    segmentText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },

    segmentTextSelected: {
      color: "#fff",
    },
  });
