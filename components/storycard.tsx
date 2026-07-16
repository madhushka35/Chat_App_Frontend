import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface Props {
  id?: number;
  name: string;
  image: string;
  online?: boolean;
  onPress?: () => void;
}

export default function StoryCard({
  name,
  image,
  online = true,
  onPress,
}: Props) {
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.avatarContainer}>
        <Image
          source={{
            uri: image.startsWith("http") ? image : `${process.env.EXPO_PUBLIC_API_URL}${image}`,
          }}
          style={styles.image}
        />

        {online && <View style={styles.online} />}
      </View>

      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
    </TouchableOpacity>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    alignItems: "center",
    marginRight: 18,
    width: 72,
  },

  avatarContainer: {
    position: "relative",
  },

  image: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: colors.primary,
  },

  online: {
    position: "absolute",
    bottom: 3,
    right: 3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#22C55E",
    borderWidth: 3,
    borderColor: colors.background,
  },

  name: {
    color: colors.text,
    marginTop: 8,
    fontSize: 12,
    textAlign: "center",
  },
});
