import Toast from "@/components/Toast";
import { AppSettingsProvider, useAppSettings } from "@/contexts/AppSettingsContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { getActiveChatUserId } from "@/services/activeChat";
import { showToast } from "@/services/toast";
import { getCachedUser } from "@/services/userCache";
import { addSocketListener } from "@/services/websocket";
import { router, Stack } from "expo-router";
import { useEffect } from "react";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppSettingsProvider>
        <AppShell />
      </AppSettingsProvider>
    </ThemeProvider>
  );
}

function AppShell() {
  const { notifEnabled, notifPreview } = useAppSettings();

  useEffect(() => {
    return addSocketListener((data) => {
      if (data.type !== "chat") return;
      if (data.sender === getActiveChatUserId()) return;
      if (!notifEnabled) return;

      const cached = getCachedUser(data.sender);

      const body = !notifPreview
        ? "New message"
        : data.messageType === "image"
          ? "📷 Photo"
          : data.messageType === "audio"
            ? "🎤 Voice message"
            : data.message;

      showToast({
        title: cached?.full_name || "New message",
        body,
        avatar: cached?.profile_image
          ? `${process.env.EXPO_PUBLIC_API_URL}${cached.profile_image}`
          : undefined,
        onPress: () =>
          router.push({
            pathname: "/(chat)/chat",
            params: {
              id: data.sender,
              name: cached?.full_name || "Chat",
              image: cached?.profile_image || "",
            },
          }),
      });
    });
  }, [notifEnabled, notifPreview]);

  return (
    <>
      <Toast />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
        }}
      />
    </>
  );
}
