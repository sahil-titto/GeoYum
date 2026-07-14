import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChip } from "@/components/ui/filter-chip";
import { LoadingSkeletonGrid } from "@/components/ui/loading-skeleton";
import { PressableScale } from "@/components/ui/pressable-scale";
import { RecipeCard } from "@/components/ui/recipe-card";
import { RecipeDetailModal } from "@/components/ui/recipe-detail-modal";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SearchBar } from "@/components/ui/search-bar";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import { useFavorites } from "@/hooks/use-favorites";
import { useRecipeDetail } from "@/hooks/use-recipe-detail";
import {
  fetchAreas,
  fetchCategories,
  fetchIngredients,
  fetchRandomMeal,
  filterMealsByArea,
  filterMealsByCategory,
  filterMealsByIngredient,
  searchMeals,
  type AreaItem,
  type CategoryItem,
  type IngredientItem,
  type MealDetail,
  type MealSummary,
} from "@/services/meal-db";

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const { favorites, toggleFavorite, isFavorite } = useFavorites();

  const [search, setSearch] = useState("");
  const [results, setResults] = useState<MealSummary[]>([]);
  const [featuredMeal, setFeaturedMeal] = useState<MealDetail | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [areas, setAreas] = useState<AreaItem[]>([]);
  const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [selectedIngredient, setSelectedIngredient] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const recipeDetail = useRecipeDetail();

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [randomMeal, categoryData, areaData, ingredientData] =
          await Promise.all([
            fetchRandomMeal(),
            fetchCategories(),
            fetchAreas(),
            fetchIngredients(),
          ]);

        if (!isMounted) return;

        setFeaturedMeal(randomMeal);
        setCategories(categoryData);
        setAreas(areaData);
        setIngredients(ingredientData);
        setResults([]);
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const activeFilterLabel = useMemo(() => {
    return (
      selectedCategory || selectedArea || selectedIngredient || "All recipes"
    );
  }, [selectedCategory, selectedArea, selectedIngredient]);

  async function handleSearch() {
    if (!search.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const meals = await searchMeals(search.trim());
      setResults(meals);
      setSelectedCategory("");
      setSelectedArea("");
      setSelectedIngredient("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to search recipes.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleFilter(
    kind: "category" | "area" | "ingredient",
    value: string,
  ) {
    try {
      setLoading(true);
      setError("");
      setSearch("");

      if (kind === "category") {
        const next = selectedCategory === value ? "" : value;
        setSelectedCategory(next);
        setSelectedArea("");
        setSelectedIngredient("");
        setResults(next ? await filterMealsByCategory(next) : []);
      } else if (kind === "area") {
        const next = selectedArea === value ? "" : value;
        setSelectedArea(next);
        setSelectedCategory("");
        setSelectedIngredient("");
        setResults(next ? await filterMealsByArea(next) : []);
      } else {
        const next = selectedIngredient === value ? "" : value;
        setSelectedIngredient(next);
        setSelectedCategory("");
        setSelectedArea("");
        setResults(next ? await filterMealsByIngredient(next) : []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load recipes.");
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
              uri:
                featuredMeal?.strMealThumb ??
                "https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg",
            }}
            style={styles.heroImage}
          />
        }
      >
        <ScreenHeader
          title="GeoYum"
          subtitle="Discover meals from around the world"
        />

        {featuredMeal ? (
          <Animated.View
            entering={FadeInDown.duration(400)}
            style={[styles.card, { backgroundColor: colors.primaryMuted }]}
          >
            <ThemedText style={[styles.eyebrow, { color: colors.primary }]}>
              TODAY&apos;S PICK
            </ThemedText>
            <View style={styles.heroRow}>
              <View style={styles.heroCopy}>
                <ThemedText type="defaultSemiBold" style={styles.recipeTitle}>
                  {featuredMeal.strMeal}
                </ThemedText>
                <ThemedText style={{ color: colors.textMuted }}>
                  {featuredMeal.strArea} • {featuredMeal.strCategory}
                </ThemedText>
              </View>
              <Pressable
                onPress={() => toggleFavorite(featuredMeal)}
                style={[styles.iconButton, { backgroundColor: colors.surface }]}
              >
                <Ionicons
                  name={isFavorite(featuredMeal.idMeal) ? "heart" : "heart-outline"}
                  size={20}
                  color={colors.primary}
                />
              </Pressable>
            </View>
            <PressableScale
              onPress={() => void recipeDetail.open(featuredMeal.idMeal)}
              style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            >
              <ThemedText style={styles.primaryButtonText}>
                Open recipe
              </ThemedText>
            </PressableScale>
          </Animated.View>
        ) : null}

        <View style={styles.searchWrapper}>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            onSubmit={handleSearch}
            placeholder="Try: pasta, sushi, curry"
          />
        </View>

        {favorites.length > 0 ? (
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Saved recipes
            </ThemedText>
            {favorites.map((meal, index) => (
              <RecipeCard
                key={meal.idMeal}
                meal={meal}
                variant="row"
                index={index}
                isFavorite={isFavorite(meal.idMeal)}
                onToggleFavorite={() => toggleFavorite(meal)}
                onPress={() => void recipeDetail.open(meal.idMeal)}
              />
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Browse by taste
          </ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillsRow}
          >
            {categories.map((category) => (
              <FilterChip
                key={category.idCategory}
                label={category.strCategory}
                selected={selectedCategory === category.strCategory}
                onPress={() => handleFilter("category", category.strCategory)}
              />
            ))}
          </ScrollView>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillsRow}
          >
            {areas.slice(0, 10).map((area) => (
              <FilterChip
                key={area.strArea}
                label={area.strArea}
                selected={selectedArea === area.strArea}
                onPress={() => handleFilter("area", area.strArea)}
              />
            ))}
          </ScrollView>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillsRow}
          >
            {ingredients.slice(0, 12).map((ingredient) => (
              <FilterChip
                key={ingredient.idIngredient}
                label={ingredient.strIngredient}
                selected={selectedIngredient === ingredient.strIngredient}
                onPress={() =>
                  handleFilter("ingredient", ingredient.strIngredient)
                }
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            {activeFilterLabel}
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
            <EmptyState message="Search for a dish or tap a filter to discover something new." />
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
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: Spacing.md,
  },
  heroCopy: {
    flex: 1,
    gap: 2,
  },
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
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
  primaryButton: {
    borderRadius: Radius.pill,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: Spacing.md,
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "700",
  },
  pillsRow: {
    marginTop: Spacing.sm,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  recipeTitle: {
    fontSize: 18,
    marginBottom: 4,
  },
  iconButton: {
    padding: Spacing.sm,
    borderRadius: Radius.pill,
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
