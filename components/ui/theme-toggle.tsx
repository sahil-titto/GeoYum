import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

import { Radius } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";

const TRACK_WIDTH = 56;
const TRACK_HEIGHT = 32;
const THUMB_SIZE = 26;

export function ThemeToggle() {
  const { colors, scheme, toggleTheme } = useAppTheme();
  const isDark = scheme === "dark";

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withTiming(isDark ? TRACK_WIDTH - THUMB_SIZE - 3 : 3, {
          duration: 220,
        }),
      },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Toggle dark mode"
      accessibilityState={{ checked: isDark }}
      onPress={toggleTheme}
      style={[
        styles.track,
        {
          backgroundColor: isDark ? colors.surfaceElevated : colors.accentMuted,
          borderColor: colors.border,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.thumb,
          thumbStyle,
          { backgroundColor: isDark ? colors.primary : colors.accent },
        ]}
      >
        <Ionicons
          name={isDark ? "moon" : "sunny"}
          size={14}
          color={colors.surface}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: Radius.pill,
    borderWidth: 1,
    justifyContent: "center",
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
  },
});
