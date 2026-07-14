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
import { SearchBar } from "@/components/ui/search-bar";
import { Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import { useFavorites } from "@/hooks/use-favorites";
import { useRecipeDetail } from "@/hooks/use-recipe-detail";
import { searchMeals, type MealSummary } from "@/services/meal-db";

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function AlphabeticRecipesScreen() {
  const { colors } = useAppTheme();
  const { toggleFavorite, isFavorite } = useFavorites();
  const recipeDetail = useRecipeDetail();

  const [selectedLetter, setSelectedLetter] = useState("A");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<MealSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadRecipes("A");
  }, []);

  async function loadRecipes(letter: string) {
    try {
      setLoading(true);
      setError("");
      setSearch("");
      setSelectedLetter(letter);
      const meals = await searchMeals(letter);
      setResults(meals);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load recipes.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    if (!search.trim()) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSelectedLetter("");
      const meals = await searchMeals(search.trim());
      setResults(meals);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed.");
    } finally {
      setLoading(false);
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
        <ScreenHeader title="A–Z Recipes" subtitle="Browse every dish alphabetically" />

        <View style={styles.searchWrapper}>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            onSubmit={handleSearch}
            placeholder="Search any recipe"
          />
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Jump to a letter
          </ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillsRow}
          >
            {letters.map((letter) => (
              <FilterChip
                key={letter}
                label={letter}
                selected={selectedLetter === letter}
                onPress={() => void loadRecipes(letter)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            {selectedLetter ? `Starting with ${selectedLetter}` : "Search results"}
          </ThemedText>
          {error ? (
            <ThemedText style={[styles.error, { color: colors.error }]}>
              {error}
            </ThemedText>
          ) : null}
          {loading ? (
            <LoadingSkeletonGrid />
          ) : results.length > 0 ? (
            <View style={styles.grid}>
              {results.map((meal, index) => (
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
            <EmptyState message="No recipes found. Try another letter or search term." />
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
  searchWrapper: {
    marginBottom: Spacing.lg,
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
