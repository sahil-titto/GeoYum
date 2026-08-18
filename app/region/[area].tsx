import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingSkeletonGrid } from "@/components/ui/loading-skeleton";
import { RecipeCard } from "@/components/ui/recipe-card";
import { RecipeDetailModal } from "@/components/ui/recipe-detail-modal";
import { getFlagUrl } from "@/constants/country-flags";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import { useFavorites } from "@/hooks/use-favorites";
import { useRecipeDetail } from "@/hooks/use-recipe-detail";
import { filterMealsByArea, type MealSummary } from "@/services/meal-db";

export default function RegionDetailScreen() {
  const { area, country } = useLocalSearchParams<{ area: string; country?: string }>();
  const areaName = decodeURIComponent(area ?? "");
  const countryName = country ? decodeURIComponent(country) : "";
  const flagUrl = countryName ? getFlagUrl(countryName) : undefined;

  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { toggleFavorite, isFavorite } = useFavorites();
  const recipeDetail = useRecipeDetail();

  const [meals, setMeals] = useState<MealSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadMeals() {
      try {
        setLoading(true);
        setError("");
        const data = await filterMealsByArea(countryName || areaName);
        if (!isMounted) return;
        setMeals(data);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load recipes for this region.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void loadMeals();

    return () => {
      isMounted = false;
    };
  }, [areaName, countryName]);

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + Spacing.lg }]}
      >
        <Animated.View entering={FadeInDown.duration(300)} style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={[styles.backButton, { backgroundColor: colors.surfaceElevated }]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>

          <View
            style={[
              styles.flagWrapper,
              { backgroundColor: colors.accentMuted, borderColor: colors.border },
            ]}
          >
            {flagUrl ? (
              <Image source={{ uri: flagUrl }} style={styles.flagImage} contentFit="cover" />
            ) : (
              <Ionicons name="globe-outline" size={32} color={colors.accent} />
            )}
          </View>
          <ThemedText type="title" style={styles.title}>
            {areaName}
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.textMuted }]}>
            {loading
              ? "Loading recipes…"
              : `${meals.length} recipe${meals.length === 1 ? "" : "s"} found`}
          </ThemedText>
        </Animated.View>

        {error ? (
          <ThemedText style={[styles.error, { color: colors.error }]}>
            {error}
          </ThemedText>
        ) : null}

        {loading ? (
          <LoadingSkeletonGrid />
        ) : meals.length > 0 ? (
          <View style={styles.grid}>
            {meals.map((meal, index) => (
              <RecipeCard
                key={meal.idMeal}
                meal={meal}
                index={index}
                isFavorite={isFavorite(meal.idMeal)}
                onToggleFavorite={() => toggleFavorite(meal)}
                onPress={() => void recipeDetail.open(meal.idMeal)}
              />
            ))}
          </View>
        ) : (
          <EmptyState
            icon="restaurant-outline"
            message="No recipes found for this region yet."
          />
        )}
      </ScrollView>

      <RecipeDetailModal
        visible={recipeDetail.visible}
        onClose={recipeDetail.close}
        loading={recipeDetail.loading}
        recipe={recipeDetail.recipe}
        isFavorite={recipeDetail.recipe ? isFavorite(recipeDetail.recipe.idMeal) : false}
        onToggleFavorite={() => {
          if (recipeDetail.recipe) toggleFavorite(recipeDetail.recipe);
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  backButton: {
    position: "absolute",
    left: 0,
    top: 0,
    padding: Spacing.sm,
    borderRadius: Radius.pill,
  },
  flagWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
    overflow: "hidden",
    borderWidth: 1.5,
  },
  flagImage: {
    width: "100%",
    height: "100%",
  },
  title: {
    fontSize: 26,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  error: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
});
