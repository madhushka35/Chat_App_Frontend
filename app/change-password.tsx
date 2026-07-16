import { changePassword } from "@/api/userApi";
import Button from "@/components/button";
import PasswordInput from "@/components/passwordInput";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  const handleSave = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert("Validation", "Both fields are required.");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Validation", "New password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await changePassword(currentPassword, newPassword);

      if (response.success) {
        Alert.alert("Success", "Password updated successfully.");
        router.back();
      } else {
        Alert.alert("Error", response.message);
      }
    } catch (err: any) {
      console.log(err);

      Alert.alert(
        "Error",
        err.response?.data?.message || "Could not update password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>Change Password</Text>

        <PasswordInput
          placeholder="Current Password"
          value={currentPassword}
          onChangeText={setCurrentPassword}
        />

        <PasswordInput
          placeholder="New Password"
          value={newPassword}
          onChangeText={setNewPassword}
        />

        <Button
          title={loading ? "Please Wait..." : "UPDATE PASSWORD"}
          onPress={handleSave}
          loading={loading}
        />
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
  });
