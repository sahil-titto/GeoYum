import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  message: string;
}

export function EmptyState({ icon = "restaurant-outline", message }: EmptyStateProps) {
  const { colors } = useAppTheme();

  return (
    <Animated.View entering={FadeIn.duration(300)} style={styles.container}>
      <View
        style={[styles.iconWrapper, { backgroundColor: colors.accentMuted }]}
      >
        <Ionicons name={icon} size={28} color={colors.accent} />
      </View>
      <ThemedText style={[styles.message, { color: colors.textMuted }]}>
        {message}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xl,
    gap: Spacing.md,
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    textAlign: "center",
    fontSize: 14,
    maxWidth: 240,
  },
});
