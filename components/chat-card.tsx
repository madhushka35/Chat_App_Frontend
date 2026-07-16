import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";

interface Props {
  id?: number;
  name: string;
  image?: string;
  message: string;
  time: string;
  unread?: number;
  online?: boolean;
  typing?: boolean;
  isGroup?: boolean;
  onPress: () => void;
}

export default function ChatCard({
  name,
  image,
  message,
  time,
  unread = 0,
  online = false,
  typing = false,
  isGroup = false,
  onPress,
}: Props) {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      <View>
        {isGroup ? (
          <View style={styles.groupAvatar}>
            <Ionicons name="people" size={26} color="#fff" />
          </View>
        ) : (
          <Image
            source={{
              uri: image?.startsWith("http") ? image : `${process.env.EXPO_PUBLIC_API_URL}${image}`,
            }}
            style={styles.avatar}
          />
        )}

        {online && <View style={styles.online} />}
      </View>

      <View style={styles.middle}>
        <Text style={styles.name}>{name}</Text>

        <Text
          numberOfLines={1}
          style={[
            styles.message,
            typing && {
              color: "#22C55E",
              fontStyle: "italic",
            },
          ]}
        >
          {typing ? "Typing..." : message}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={styles.time}>{time}</Text>

        {unread > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unread}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,

    borderRadius: 20,

    padding: 15,

    marginBottom: 15,
  },

  avatar: {
    width: 65,
    height: 65,
    borderRadius: 33,
  },

  groupAvatar: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  online: {
    position: "absolute",
    bottom: 2,
    right: 2,

    width: 18,
    height: 18,

    borderRadius: 9,

    backgroundColor: "#22C55E",

    borderWidth: 3,

    borderColor: colors.card,
  },

  middle: {
    flex: 1,
    marginLeft: 15,
  },

  name: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 18,
  },

  message: {
    color: colors.textSecondary,
    marginTop: 6,
    fontSize: 14,
  },

  right: {
    alignItems: "flex-end",
  },

  time: {
    color: colors.textSecondary,
    fontSize: 12,
  },

  badge: {
    marginTop: 10,

    minWidth: 22,
    height: 22,

    borderRadius: 11,

    backgroundColor: colors.primary,

    justifyContent: "center",

    alignItems: "center",

    paddingHorizontal: 6,
  },

  badgeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
});
