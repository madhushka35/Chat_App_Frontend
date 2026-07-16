import Colors from "@/constants/colors";
import { useAppTheme } from "@/contexts/ThemeContext";

export default function useAppStyles() {
  const { theme, toggleTheme } = useAppTheme();

  return {
    theme,
    colors: Colors[theme],
    toggleTheme,
  };
}
