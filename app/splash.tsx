import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text } from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import { getToken } from "@/services/storage";
import { useRouter } from "expo-router";

export default function Splash() {
  const router = useRouter();

  const opacity = useRef(new Animated.Value(0)).current;

  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),

      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(async () => {
      const token = await getToken();

      router.replace(token ? "/(tabs)" : "/(auth)/login");
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={["#0F172A", "#18181B", "#7C3AED"]}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      >
        <Text style={styles.logo}>💬</Text>
      </Animated.View>

      <Animated.Text style={[styles.title, { opacity }]}>
        ChatVerse
      </Animated.Text>

      <Animated.Text style={[styles.subtitle, { opacity }]}>
        Connect Anywhere Anytime
      </Animated.Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },

  logo: {
    fontSize: 70,
  },

  title: {
    marginTop: 30,
    fontSize: 36,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 1,
  },

  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: "#D4D4D8",
  },
});
