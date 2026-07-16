import { login } from "@/api/authApi";
import Button from "@/components/button";
import Input from "@/components/input";
import PasswordInput from "@/components/passwordInput";
import Colors from "@/constants/colors";
import { saveToken, saveUser } from "@/services/storage";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const handleLogin = async () => {
    if (!email.trim()) {
      Alert.alert("Validation", "Please enter your email");
      return;
    }

    if (!password.trim()) {
      Alert.alert("Validation", "Please enter your password");
      return;
    }

    try {
      setLoading(true);

      const response = await login(email, password);

      if (response.success) {
        await saveToken(response.token);
        await saveUser(response.user);

        router.replace("/(tabs)");
      } else {
        Alert.alert("Login", response.message);
      }
    } catch (error: any) {
      console.log(error);

      if (error.response) {
        Alert.alert("Error", error.response.data.message);
      } else {
        Alert.alert(
          "Connection Error",
          "Please check your internet or backend server.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#09090B", "#18181B", "#7C3AED"]}
      style={styles.container}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.content}>
          <View style={styles.logo}>
            <Ionicons name="chatbubbles" size={60} color="white" />
          </View>

          <Text style={styles.title}>Welcome Back</Text>

          <Text style={styles.subtitle}>Login to continue chatting</Text>

          <Input
            placeholder="Email Address"
            value={email}
            onChangeText={setEmail}
            icon={
              <Ionicons
                name="mail-outline"
                size={22}
                color={Colors.dark.textSecondary}
              />
            }
          />

          <PasswordInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            style={styles.forgot}
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "Password reset isn't available yet.",
              )
            }
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <Button
            title={loading ? "Please Wait..." : "LOGIN"}
            onPress={handleLogin}
          />
          <View style={styles.orContainer}>
            <View style={styles.line} />
            <Text style={styles.or}>OR</Text>
            <View style={styles.line} />
          </View>

          <TouchableOpacity
            style={styles.social}
            onPress={() =>
              Alert.alert("Coming Soon", "Google sign-in isn't available yet.")
            }
          >
            <Ionicons name="logo-google" size={22} color="#EA4335" />

            <Text style={styles.socialText}>Continue with Google</Text>
          </TouchableOpacity>

          <View style={styles.bottom}>
            <Text style={{ color: "#aaa" }}>Dont have an account?</Text>

            <Link href="/(auth)/register">
              <Text
                style={styles.signup}
                onPress={() => router.push("/register")}
              >
                Register
              </Text>
            </Link>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  logo: {
    width: 110,
    height: 110,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
  },

  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "white",
    textAlign: "center",
  },

  subtitle: {
    textAlign: "center",
    color: "#bbb",
    marginBottom: 35,
    marginTop: 8,
  },

  forgot: {
    alignSelf: "flex-end",
    marginBottom: 20,
  },

  forgotText: {
    color: Colors.dark.primary,
    fontWeight: "600",
  },

  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 25,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#333",
  },

  or: {
    color: "#aaa",
    marginHorizontal: 15,
  },

  social: {
    height: 58,
    borderRadius: 18,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  socialText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: "600",
  },

  bottom: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 35,
  },

  signup: {
    marginLeft: 6,
    color: Colors.dark.primary,
    fontWeight: "700",
  },
});
