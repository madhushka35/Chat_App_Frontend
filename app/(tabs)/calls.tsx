import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";

export default function Calls() {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Calls</Text>

      <View style={styles.empty}>
        <Ionicons name="call-outline" size={48} color={colors.textSecondary} />
        <Text style={styles.emptyText}>Call history will appear here soon</Text>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors: typeof Colors.dark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 20,
    },

    title: {
      color: colors.text,
      fontSize: 28,
      fontWeight: "700",
      marginTop: 10,
      marginBottom: 20,
    },

    empty: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      marginTop: -60,
    },

    emptyText: {
      color: colors.textSecondary,
      marginTop: 15,
      fontSize: 15,
    },
  });
