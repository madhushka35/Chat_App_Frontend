import React, { createContext, useContext, useEffect, useState } from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

export type FontSize = "small" | "medium" | "large";

interface AppSettingsContextType {
  notifEnabled: boolean;
  notifPreview: boolean;
  wallpaper: string | null;
  fontSize: FontSize;
  setNotifEnabled: (value: boolean) => void;
  setNotifPreview: (value: boolean) => void;
  setWallpaper: (value: string | null) => void;
  setFontSize: (value: FontSize) => void;
}

const AppSettingsContext = createContext({} as AppSettingsContextType);

const KEYS = {
  notifEnabled: "SETTINGS_NOTIF_ENABLED",
  notifPreview: "SETTINGS_NOTIF_PREVIEW",
  wallpaper: "SETTINGS_WALLPAPER",
  fontSize: "SETTINGS_FONT_SIZE",
};

export function AppSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [notifEnabled, setNotifEnabledState] = useState(true);
  const [notifPreview, setNotifPreviewState] = useState(true);
  const [wallpaper, setWallpaperState] = useState<string | null>(null);
  const [fontSize, setFontSizeState] = useState<FontSize>("medium");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const [notifEnabledSaved, notifPreviewSaved, wallpaperSaved, fontSizeSaved] =
      await AsyncStorage.multiGet([
        KEYS.notifEnabled,
        KEYS.notifPreview,
        KEYS.wallpaper,
        KEYS.fontSize,
      ]);

    if (notifEnabledSaved[1] != null) setNotifEnabledState(notifEnabledSaved[1] === "1");
    if (notifPreviewSaved[1] != null) setNotifPreviewState(notifPreviewSaved[1] === "1");
    if (wallpaperSaved[1] != null) setWallpaperState(wallpaperSaved[1] || null);

    if (
      fontSizeSaved[1] === "small" ||
      fontSizeSaved[1] === "medium" ||
      fontSizeSaved[1] === "large"
    ) {
      setFontSizeState(fontSizeSaved[1]);
    }
  };

  const setNotifEnabled = (value: boolean) => {
    setNotifEnabledState(value);
    AsyncStorage.setItem(KEYS.notifEnabled, value ? "1" : "0");
  };

  const setNotifPreview = (value: boolean) => {
    setNotifPreviewState(value);
    AsyncStorage.setItem(KEYS.notifPreview, value ? "1" : "0");
  };

  const setWallpaper = (value: string | null) => {
    setWallpaperState(value);
    AsyncStorage.setItem(KEYS.wallpaper, value || "");
  };

  const setFontSize = (value: FontSize) => {
    setFontSizeState(value);
    AsyncStorage.setItem(KEYS.fontSize, value);
  };

  return (
    <AppSettingsContext.Provider
      value={{
        notifEnabled,
        notifPreview,
        wallpaper,
        fontSize,
        setNotifEnabled,
        setNotifPreview,
        setWallpaper,
        setFontSize,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
}

export const useAppSettings = () => useContext(AppSettingsContext);
