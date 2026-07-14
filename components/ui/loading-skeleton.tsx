import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";

function ShimmerBlock({ style }: { style: object }) {
  const { colors } = useAppTheme();
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 700 }),
        withTiming(0.5, { duration: 700 }),
      ),
      -1,
      true,
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        style,
        animatedStyle,
        { backgroundColor: colors.surfaceElevated },
      ]}
    />
  );
}

export function LoadingSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, index) => (
        <ShimmerBlock key={index} style={styles.gridItem} />
      ))}
    </View>
  );
}

export function LoadingSkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <ShimmerBlock key={index} style={styles.row} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  gridItem: {
    width: "48%",
    aspectRatio: 1,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
  },
  row: {
    height: 72,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
  },
});
