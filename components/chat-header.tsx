import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  name: string;
  image?: string;
  online?: boolean;
  typing?: boolean;
  isGroup?: boolean;
  memberCount?: number;
  onCallPress?: () => void;
}

export default function ChatHeader({
  name,
  image,
  online = true,
  typing = false,
  isGroup = false,
  memberCount = 0,
  onCallPress,
}: Props) {
  const router = useRouter();
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={26} color={colors.text} />
      </TouchableOpacity>

      {isGroup ? (
        <View style={styles.groupAvatar}>
          <Ionicons name="people" size={22} color="#fff" />
        </View>
      ) : (
        <Image source={{ uri: image }} style={styles.avatar} />
      )}

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{name}</Text>

        {isGroup ? (
          <Text style={styles.groupStatus}>
            {memberCount} member{memberCount === 1 ? "" : "s"}
          </Text>
        ) : (
          <Text style={[styles.status, typing && styles.typing]}>
            {typing ? "typing..." : online ? "Online" : "Offline"}
          </Text>
        )}
      </View>

      <TouchableOpacity onPress={onCallPress}>
        <Ionicons name="call-outline" size={24} color={colors.text} />
      </TouchableOpacity>

      <TouchableOpacity style={{ marginLeft: 20 }} onPress={onCallPress}>
        <Ionicons name="videocam-outline" size={26} color={colors.text} />
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    height: 90,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginHorizontal: 15,
  },

  groupAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginHorizontal: 15,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  name: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },

  status: {
    color: "#22C55E",
    marginTop: 3,
  },

  groupStatus: {
    color: colors.textSecondary,
    marginTop: 3,
  },

  typing: {
    color: colors.primary,
    fontStyle: "italic",
  },
});
