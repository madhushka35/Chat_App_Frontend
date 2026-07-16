import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { registerToastListener, ToastData } from "@/services/toast";

const VISIBLE_DURATION = 3500;

export default function Toast() {
  const [toast, setToast] = useState<ToastData | null>(null);
  const translateY = useRef(new Animated.Value(-150)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  const hide = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);

    Animated.timing(translateY, {
      toValue: -150,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setToast(null));
  };

  useEffect(() => {
    registerToastListener((data) => {
      setToast(data);

      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        friction: 8,
      }).start();

      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(hide, VISIBLE_DURATION);
    });

    return () => registerToastListener(null);
  }, []);

  if (!toast) return null;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { top: insets.top + 8, transform: [{ translateY }] },
      ]}
    >
      <Pressable
        style={styles.container}
        onPress={() => {
          toast.onPress?.();
          hide();
        }}
      >
        {toast.avatar ? (
          <Image source={{ uri: toast.avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Ionicons name="chatbubble" size={18} color="#fff" />
          </View>
        )}

        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {toast.title}
          </Text>
          <Text style={styles.body} numberOfLines={1}>
            {toast.body}
          </Text>
        </View>

        <Pressable onPress={hide} hitSlop={10}>
          <Ionicons name="close" size={18} color={colors.textSecondary} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (colors: typeof Colors.dark) =>
  StyleSheet.create({
    wrapper: {
      position: "absolute",
      left: 12,
      right: 12,
      zIndex: 999,
    },

    container: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 10,
    },

    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
    },

    avatarFallback: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },

    textContainer: {
      flex: 1,
      marginHorizontal: 12,
    },

    title: {
      color: colors.text,
      fontWeight: "700",
      fontSize: 15,
    },

    body: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 2,
    },
  });
