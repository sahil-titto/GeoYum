import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInRight } from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { PressableScale } from "@/components/ui/pressable-scale";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";

interface PhotoTileProps {
  image?: string;
  label: string;
  selected: boolean;
  onPress: () => void;
  index?: number;
  variant?: "square" | "circle";
}

export function PhotoTile({
  image,
  label,
  selected,
  onPress,
  index = 0,
  variant = "square",
}: PhotoTileProps) {
  const { colors } = useAppTheme();

  if (variant === "circle") {
    return (
      <Animated.View entering={FadeInRight.delay(index * 30).duration(300)} style={styles.circleWrapper}>
        <PressableScale onPress={onPress} scaleTo={0.93} style={styles.circleTouchable}>
          <View
            style={[
              styles.circleImageWrapper,
              {
                backgroundColor: colors.accentMuted,
                borderColor: selected ? colors.primary : colors.border,
                borderWidth: selected ? 2.5 : 1,
              },
            ]}
          >
            {image ? (
              <Image source={{ uri: image }} style={styles.fill} contentFit="cover" />
            ) : (
              <Ionicons name="restaurant-outline" size={22} color={colors.accent} />
            )}
          </View>
          <ThemedText
            style={[styles.circleLabel, selected && { color: colors.primary, fontWeight: "700" }]}
            numberOfLines={1}
          >
            {label}
          </ThemedText>
        </PressableScale>
      </Animated.View>
    );
  }

  return (
    <Animated.View entering={FadeInRight.delay(index * 30).duration(300)} style={styles.squareWrapper}>
      <PressableScale
        onPress={onPress}
        scaleTo={0.94}
        style={[
          styles.squareTouchable,
          { borderColor: selected ? colors.primary : "transparent" },
        ]}
      >
        {image ? (
          <Image source={{ uri: image }} style={styles.fill} contentFit="cover" />
        ) : (
          <View style={[styles.fill, styles.fallback, { backgroundColor: colors.accentMuted }]}>
            <Ionicons name="restaurant-outline" size={22} color={colors.accent} />
          </View>
        )}
        <LinearGradient colors={["transparent", "rgba(0,0,0,0.75)"]} style={styles.gradient} />
        {selected ? (
          <View style={[styles.checkBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="checkmark" size={12} color="#FFFFFF" />
          </View>
        ) : null}
        <ThemedText
          style={styles.squareLabel}
          numberOfLines={2}
          lightColor="#FFFFFF"
          darkColor="#FFFFFF"
        >
          {label}
        </ThemedText>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  squareWrapper: {
    marginRight: Spacing.sm,
  },
  squareTouchable: {
    width: 92,
    height: 92,
    borderRadius: Radius.md,
    overflow: "hidden",
    borderWidth: 2.5,
  },
  fill: {
    width: "100%",
    height: "100%",
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  gradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "65%",
  },
  squareLabel: {
    position: "absolute",
    left: Spacing.xs,
    right: Spacing.xs,
    bottom: 6,
    fontSize: 12,
    fontWeight: "700",
  },
  checkBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  circleWrapper: {
    marginRight: Spacing.md,
    width: 72,
  },
  circleTouchable: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  circleImageWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  circleLabel: {
    fontSize: 12,
    textAlign: "center",
  },
});
