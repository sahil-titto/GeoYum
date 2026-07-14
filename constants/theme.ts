/**
 * GeoYum's fixed design system: a bold red & gold recipe-app palette,
 * available in a light and a dark variant. `Colors.light` / `Colors.dark`
 * keep the shape the original Expo template exposed so `useThemeColor`,
 * `ThemedText`, and `ThemedView` keep working unmodified.
 */

import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#2A1608",
    textMuted: "#8A6F5C",
    background: "#FFF8F1",
    surface: "#FFFFFF",
    surfaceElevated: "#FFF1E4",
    border: "#F0DDC8",
    primary: "#D62828",
    primaryMuted: "#F8D7D2",
    accent: "#E8A324",
    accentMuted: "#FBEBC7",
    tint: "#D62828",
    icon: "#8A6F5C",
    tabIconDefault: "#B79A85",
    tabIconSelected: "#D62828",
    tabBarBackground: "#FFFFFF",
    overlay: "rgba(42, 22, 8, 0.55)",
    success: "#2E7D32",
    error: "#C62828",
  },
  dark: {
    text: "#FBEFE3",
    textMuted: "#C7A98F",
    background: "#160D08",
    surface: "#241209",
    surfaceElevated: "#2E170C",
    border: "#3C2213",
    primary: "#FF5A4E",
    primaryMuted: "#4A231D",
    accent: "#F4B942",
    accentMuted: "#42320F",
    tint: "#FF5A4E",
    icon: "#C7A98F",
    tabIconDefault: "#8A6F5C",
    tabIconSelected: "#FF5A4E",
    tabBarBackground: "#1C0F07",
    overlay: "rgba(0, 0, 0, 0.65)",
    success: "#66BB6A",
    error: "#EF5350",
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
