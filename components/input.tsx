import React from "react";

import { StyleSheet, TextInput, TextInputProps, View } from "react-native";

import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";

interface InputProps extends TextInputProps {
  icon?: React.ReactNode;
}

export default function Input({ icon, ...props }: InputProps) {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      {icon}

      <TextInput
        placeholderTextColor={colors.textSecondary}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    flexDirection: "row",

    alignItems: "center",

    backgroundColor: colors.input,

    borderRadius: 18,

    paddingHorizontal: 18,

    marginBottom: 18,

    height: 60,

    borderWidth: 1,

    borderColor: colors.border,
  },

  input: {
    flex: 1,

    color: colors.text,

    fontSize: 16,

    marginLeft: 10,
  },
});
