import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = "Search chats...",
}: Props) {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <Ionicons name="search" size={22} color={colors.textSecondary} />

      <TextInput
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
      />

      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChangeText("")}>
          <Ionicons
            name="close-circle"
            size={20}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    height: 60,
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,

    borderWidth: 1,
    borderColor: colors.border,
  },

  input: {
    flex: 1,
    marginHorizontal: 15,
    fontSize: 16,
    color: colors.text,
  },
});
