import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, TouchableOpacity } from "react-native";

interface Props {
  onPress?: () => void;
}

export default function FloatingButton({ onPress }: Props) {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Ionicons name="add" size={30} color="#fff" />
    </TouchableOpacity>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  button: {
    position: "absolute",
    bottom: 25,
    right: 25,

    width: 65,
    height: 65,

    borderRadius: 35,

    backgroundColor: colors.primary,

    justifyContent: "center",
    alignItems: "center",

    elevation: 8,
  },
});
