import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export default function PasswordInput({
  value,
  onChangeText,
  placeholder,
}: Props) {
  const [hide, setHide] = useState(true);
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <Ionicons
        name="lock-closed-outline"
        size={22}
        color={colors.textSecondary}
      />

      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        secureTextEntry={hide}
        value={value}
        onChangeText={onChangeText}
      />

      <TouchableOpacity onPress={() => setHide(!hide)}>
        <Ionicons
          name={hide ? "eye-off-outline" : "eye-outline"}
          size={22}
          color={colors.textSecondary}
        />
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    height: 60,
    borderRadius: 18,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 18,
    marginBottom: 18,
  },

  input: {
    flex: 1,
    marginHorizontal: 12,
    color: colors.text,
    fontSize: 16,
  },
});
