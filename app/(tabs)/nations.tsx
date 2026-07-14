import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChip } from "@/components/ui/filter-chip";
import { LoadingSkeletonGrid } from "@/components/ui/loading-skeleton";
import { RecipeCard } from "@/components/ui/recipe-card";
import { RecipeDetailModal } from "@/components/ui/recipe-detail-modal";
import { ScreenHeader } from "@/components/ui/screen-header";
import { Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import { useFavorites } from "@/hooks/use-favorites";
import { useRecipeDetail } from "@/hooks/use-recipe-detail";
import {
  fetchAreas,
  filterMealsByArea,
  type AreaItem,
  type MealSummary,
} from "@/services/meal-db";

export default function NationsScreen() {
  const { colors } = useAppTheme();
  const { toggleFavorite, isFavorite } = useFavorites();
  const recipeDetail = useRecipeDetail();

  const [areas, setAreas] = useState<AreaItem[]>([]);
  const [selectedArea, setSelectedArea] = useState("");
  const [meals, setMeals] = useState<MealSummary[]>([]);
  const [loadingAreas, setLoadingAreas] = useState(true);
  const [loadingMeals, setLoadingMeals] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadAreas() {
      try {
        const data = await fetchAreas();
        if (!isMounted) return;
        setAreas(data);
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : "Unable to load regions.");
      } finally {
        if (isMounted) setLoadingAreas(false);
      }
    }

    void loadAreas();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleAreaPress(area: string) {
    try {
      setLoadingMeals(true);
      setError("");
      setSelectedArea(area);
      const regionMeals = await filterMealsByArea(area);
      setMeals(regionMeals);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load recipes for this region.",
      );
    } finally {
      setLoadingMeals(false);
    }
  }

  return (
    <>
      <ParallaxScrollView
        headerBackgroundColor={{ light: colors.accentMuted, dark: colors.surfaceElevated }}
        headerImage={
          <Image
            source={{
              uri: "https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg",
            }}
            style={styles.heroImage}
          />
        }
      >
        <ScreenHeader title="World Cuisine" subtitle="Tap a region to see its dishes" />

        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Regions
          </ThemedText>
          {loadingAreas ? (
            <LoadingSkeletonGrid count={4} />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.pillsRow}
            >
              {areas.map((area) => (
                <FilterChip
                  key={area.strArea}
                  label={area.strArea}
                  selected={selectedArea === area.strArea}
                  onPress={() => void handleAreaPress(area.strArea)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            {selectedArea ? `${selectedArea} recipes` : "Select a region"}
          </ThemedText>
          {error ? (
            <ThemedText style={[styles.error, { color: colors.error }]}>
              {error}
            </ThemedText>
          ) : null}
          {loadingMeals ? (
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
              icon="earth-outline"
              message="Select a region above to discover its local favourites."
            />
          )}
        </View>
      </ParallaxScrollView>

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
    </>
  );
}

const styles = StyleSheet.create({
  heroImage: {
    width: "100%",
    height: "100%",
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: Spacing.sm,
  },
  pillsRow: {
    marginTop: Spacing.sm,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  error: {
    marginBottom: Spacing.sm,
  },
});
