import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { PressableScale } from "@/components/ui/pressable-scale";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import type { MealSummary } from "@/services/meal-db";

interface RecipeCardProps {
  meal: MealSummary;
  onPress: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  index?: number;
  variant?: "grid" | "row";
}

export function RecipeCard({
  meal,
  onPress,
  isFavorite,
  onToggleFavorite,
  index = 0,
  variant = "grid",
}: RecipeCardProps) {
  const { colors } = useAppTheme();
  const heartScale = useSharedValue(1);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  function handleToggleFavorite() {
    heartScale.value = withSequence(
      withSpring(1.35, { damping: 6, stiffness: 300 }),
      withSpring(1, { damping: 8, stiffness: 260 }),
    );
    onToggleFavorite();
  }

  if (variant === "row") {
    return (
      <Animated.View entering={FadeInDown.delay(index * 40).duration(350)}>
        <PressableScale
          onPress={onPress}
          scaleTo={0.97}
          style={[styles.row, { backgroundColor: colors.surface }]}
        >
          <Image source={{ uri: meal.strMealThumb }} style={styles.rowThumb} />
          <View style={styles.rowMeta}>
            <ThemedText type="defaultSemiBold" numberOfLines={1}>
              {meal.strMeal}
            </ThemedText>
            <ThemedText style={{ color: colors.textMuted, fontSize: 13 }}>
              {meal.strCategory ?? "Recipe"} • {meal.strArea ?? "World"}
            </ThemedText>
          </View>
          <Pressable onPress={handleToggleFavorite} hitSlop={8}>
            <Animated.View style={heartStyle}>
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={20}
                color={colors.primary}
              />
            </Animated.View>
          </Pressable>
        </PressableScale>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 60).duration(400)}
      style={styles.gridWrapper}
    >
      <PressableScale
        onPress={onPress}
        scaleTo={0.96}
        style={[styles.gridCard, { backgroundColor: colors.surface }]}
      >
        <View style={styles.imageWrapper}>
          <Image source={{ uri: meal.strMealThumb }} style={styles.gridImage} />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.75)"]}
            style={styles.gradient}
          />
          <Pressable
            onPress={handleToggleFavorite}
            hitSlop={8}
            style={[styles.favoriteButton, { backgroundColor: colors.overlay }]}
          >
            <Animated.View style={heartStyle}>
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={16}
                color={isFavorite ? colors.primary : "#FFFFFF"}
              />
            </Animated.View>
          </Pressable>
          <View style={styles.captionOverlay}>
            <ThemedText
              style={styles.captionTitle}
              numberOfLines={2}
              lightColor="#FFFFFF"
              darkColor="#FFFFFF"
            >
              {meal.strMeal}
            </ThemedText>
            {meal.strArea ? (
              <ThemedText
                style={styles.captionMeta}
                lightColor="#F4EFE9"
                darkColor="#F4EFE9"
              >
                {meal.strArea}
              </ThemedText>
            ) : null}
          </View>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  gridWrapper: {
    width: "48%",
  },
  gridCard: {
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  imageWrapper: {
    aspectRatio: 1,
    width: "100%",
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "60%",
  },
  favoriteButton: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    width: 30,
    height: 30,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  captionOverlay: {
    position: "absolute",
    left: Spacing.sm,
    right: Spacing.sm,
    bottom: Spacing.sm,
    gap: 2,
  },
  captionTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  captionMeta: {
    fontSize: 12,
    opacity: 0.9,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  rowThumb: {
    width: 56,
    height: 56,
    borderRadius: Radius.sm,
  },
  rowMeta: {
    flex: 1,
    gap: 2,
  },
});
