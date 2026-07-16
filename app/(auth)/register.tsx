import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Link, router } from "expo-router";

import Colors from "@/constants/colors";

import Button from "@/components/button";
import Input from "@/components/input";
import PasswordInput from "@/components/passwordInput";
import { SafeAreaView } from "react-native-safe-area-context";

import { registerUser } from "@/api/authApi";

export default function Register() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim()) {
      Alert.alert("Validation", "Please enter your full name");
      return;
    }

    if (!mobile.trim()) {
      Alert.alert("Validation", "Please enter your mobile number");
      return;
    }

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

      const response = await registerUser(name, mobile, email, password);

      if (response.success) {
        Alert.alert("Success", "Account created successfully.", [
          {
            text: "OK",
            onPress: () => router.replace("/login"),
          },
        ]);
      } else {
        Alert.alert("Register", response.message);
      }
    } catch (error: any) {
      console.log(error);

      if (error.response) {
        Alert.alert("Error", error.response.data.message);
      } else {
        Alert.alert("Connection Error", "Cannot connect to server.");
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
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logo}>
            <Ionicons name="person-add" size={60} color="white" />
          </View>

          <Text style={styles.title}>Create Account</Text>

          <Text style={styles.subtitle}>Register and start chatting</Text>

          <Input
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
            icon={
              <Ionicons
                name="person-outline"
                size={22}
                color={Colors.dark.textSecondary}
              />
            }
          />

          <Input
            placeholder="Mobile Number"
            keyboardType="phone-pad"
            value={mobile}
            onChangeText={setMobile}
            icon={
              <Ionicons
                name="call-outline"
                size={22}
                color={Colors.dark.textSecondary}
              />
            }
          />

          <Input
            placeholder="Email Address"
            keyboardType="email-address"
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

          <Button
            title={loading ? "Please Wait..." : "CREATE ACCOUNT"}
            onPress={handleRegister}
          />

          <View style={styles.bottom}>
            <Text style={{ color: "#aaa" }}>Already have an account?</Text>

            <Link href="/login">
              <Text style={styles.login}>Login</Text>
            </Link>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 25,
    justifyContent: "center",
    flexGrow: 1,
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
    color: "#fff",
    textAlign: "center",
  },

  subtitle: {
    textAlign: "center",
    color: "#aaa",
    marginTop: 8,
    marginBottom: 35,
  },

  bottom: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 30,
  },

  login: {
    marginLeft: 6,
    color: Colors.dark.primary,
    fontWeight: "700",
  },
});
