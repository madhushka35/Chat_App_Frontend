import { getProfile, updateProfile, uploadProfileImage } from "@/api/userApi";
import Button from "@/components/button";
import Input from "@/components/input";
import Colors from "@/constants/colors";
import useAppStyles from "@/hooks/useAppStyles";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditProfile() {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [about, setAbout] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { colors } = useAppStyles();
  const styles = createStyles(colors);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const response = await getProfile();

      if (response.success) {
        setUser(response.user);

        setFullName(response.user.full_name || "");
        setMobile(response.user.mobile || "");
        setAbout(response.user.about || "");
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert("Validation", "Full Name is required");

      return;
    }

    try {
      setLoading(true);

      const response = await updateProfile(fullName, mobile, about);

      if (response.success) {
        Alert.alert("Success", "Profile Updated Successfully");

        router.back();
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Permission", "Gallery permission is required.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const response = await uploadProfileImage(result.assets[0].uri);

      if (response.success) {
        Alert.alert("Success", "Profile image updated.");

        await loadUser();
      }
    } catch (err: any) {
      console.log(err);

      Alert.alert("Error", "Image upload failed.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
            <Image
              source={{
                uri: user?.profile_image
                  ? `${process.env.EXPO_PUBLIC_API_URL}${user.profile_image}?t=${Date.now()}`
                  : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user?.full_name || "User",
                    )}&background=7C3AED&color=ffffff&size=256`,
              }}
              style={styles.avatar}
            />

            <View style={styles.camera}>
              <Ionicons name="camera" size={18} color="#fff" />
            </View>
          </TouchableOpacity>

          <Text style={styles.title}>Edit Profile</Text>
        </View>

        <Input
          placeholder="Full Name"
          value={fullName}
          onChangeText={setFullName}
        />

        <Input
          placeholder="Mobile"
          value={mobile}
          onChangeText={setMobile}
          keyboardType="phone-pad"
        />

        <Input placeholder="About" value={about} onChangeText={setAbout} />

        <Button
          title={loading ? "Please Wait..." : "SAVE CHANGES"}
          onPress={handleSave}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },

  header: {
    alignItems: "center",
    marginBottom: 30,
    marginTop: 20,
  },

  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "700",
    marginTop: 10,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#7C3AED",
  },

  camera: {
    position: "absolute",
    right: 0,
    bottom: 0,

    width: 36,
    height: 36,

    borderRadius: 18,

    backgroundColor: "#7C3AED",

    justifyContent: "center",
    alignItems: "center",

    borderWidth: 2,
    borderColor: "#fff",
  },
});
