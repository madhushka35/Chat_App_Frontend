import React from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
} from "react-native";

import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
}

export default function Button({
  title,
  onPress,
  loading = false,
}: ButtonProps) {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  button: {
    height: 58,

    borderRadius: 18,

    backgroundColor: colors.primary,

    justifyContent: "center",

    alignItems: "center",

    marginVertical: 10,

    shadowColor: "#000",

    shadowOffset: {
      width: 0,
      height: 8,
    },

    shadowOpacity: 0.3,

    shadowRadius: 10,

    elevation: 8,
  },

  text: {
    color: "#fff",

    fontSize: 18,

    fontWeight: "700",
  },
});
