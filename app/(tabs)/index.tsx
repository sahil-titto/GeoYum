import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingSkeletonGrid } from "@/components/ui/loading-skeleton";
import { PhotoTile } from "@/components/ui/photo-tile";
import { PressableScale } from "@/components/ui/pressable-scale";
import { RecipeCard } from "@/components/ui/recipe-card";
import { RecipeDetailModal } from "@/components/ui/recipe-detail-modal";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SearchBar } from "@/components/ui/search-bar";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { getFlagUrl } from "@/constants/country-flags";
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
  getIngredientImageUrl,
  searchMeals,
  type AreaItem,
  type CategoryItem,
  type IngredientItem,
  type MealDetail,
  type MealSummary,
} from "@/services/meal-db";

type BrowseTab = "category" | "area" | "ingredient";

const BROWSE_TABS: { value: BrowseTab; label: string }[] = [
  { value: "category", label: "Categories" },
  { value: "area", label: "Regions" },
  { value: "ingredient", label: "Ingredients" },
];

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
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
  const [browseTab, setBrowseTab] = useState<BrowseTab>("category");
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

  const sortedAreas = useMemo(() => {
    return [...areas].sort((a, b) => {
      const aIsIndia = a.strCountry === "India" ? 0 : 1;
      const bIsIndia = b.strCountry === "India" ? 0 : 1;
      return aIsIndia - bIsIndia;
    });
  }, [areas]);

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
    queryValue: string = value,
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
        setResults(next ? await filterMealsByArea(queryValue) : []);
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
      <ThemedView style={styles.container}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + Spacing.lg },
          ]}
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
              <View style={styles.pickImageWrapper}>
                <Image
                  source={{ uri: featuredMeal.strMealThumb }}
                  style={styles.pickImage}
                  contentFit="cover"
                />
                <View
                  style={[
                    styles.eyebrowBadge,
                    { backgroundColor: colors.overlay },
                  ]}
                >
                  <ThemedText
                    style={styles.eyebrow}
                    lightColor="#FFFFFF"
                    darkColor="#FFFFFF"
                  >
                    FEATURED
                  </ThemedText>
                </View>
              </View>
              <View style={styles.pickBody}>
                <View style={styles.heroRow}>
                  <View style={styles.heroCopy}>
                    <ThemedText
                      type="defaultSemiBold"
                      style={styles.recipeTitle}
                    >
                      {featuredMeal.strMeal}
                    </ThemedText>
                    <ThemedText style={{ color: colors.textMuted }}>
                      {featuredMeal.strArea} • {featuredMeal.strCategory}
                    </ThemedText>
                  </View>
                  <Pressable
                    onPress={() => toggleFavorite(featuredMeal)}
                    style={[
                      styles.iconButton,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <Ionicons
                      name={
                        isFavorite(featuredMeal.idMeal)
                          ? "heart"
                          : "heart-outline"
                      }
                      size={20}
                      color={colors.primary}
                    />
                  </Pressable>
                </View>
                <PressableScale
                  onPress={() => void recipeDetail.open(featuredMeal.idMeal)}
                  style={[
                    styles.primaryButton,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <ThemedText style={styles.primaryButtonText}>
                    Open recipe
                  </ThemedText>
                </PressableScale>
              </View>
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
            <SegmentedControl
              options={BROWSE_TABS}
              value={browseTab}
              onChange={setBrowseTab}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.tileRow}
              contentContainerStyle={styles.tileRowContent}
            >
              {browseTab === "category" &&
                categories.map((category, index) => (
                  <PhotoTile
                    key={category.idCategory}
                    image={category.strCategoryThumb}
                    label={category.strCategory}
                    selected={selectedCategory === category.strCategory}
                    index={index}
                    onPress={() =>
                      handleFilter("category", category.strCategory)
                    }
                  />
                ))}
              {browseTab === "area" &&
                sortedAreas
                  .slice(0, 15)
                  .map((area, index) => (
                    <PhotoTile
                      key={area.strArea}
                      variant="circle"
                      image={
                        area.strCountry
                          ? getFlagUrl(area.strCountry)
                          : undefined
                      }
                      label={area.strArea}
                      selected={selectedArea === area.strArea}
                      index={index}
                      onPress={() =>
                        handleFilter("area", area.strArea, area.strCountry || area.strArea)
                      }
                    />
                  ))}
              {browseTab === "ingredient" &&
                ingredients
                  .slice(0, 15)
                  .map((ingredient, index) => (
                    <PhotoTile
                      key={ingredient.idIngredient}
                      image={getIngredientImageUrl(ingredient.strIngredient)}
                      label={ingredient.strIngredient}
                      selected={selectedIngredient === ingredient.strIngredient}
                      index={index}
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
        </ScrollView>
      </ThemedView>

      <RecipeDetailModal
        visible={recipeDetail.visible}
        onClose={recipeDetail.close}
        loading={recipeDetail.loading}
        recipe={recipeDetail.recipe}
        isFavorite={
          recipeDetail.recipe ? isFavorite(recipeDetail.recipe.idMeal) : false
        }
        onToggleFavorite={() => {
          if (recipeDetail.recipe) toggleFavorite(recipeDetail.recipe);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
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
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  card: {
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  pickImageWrapper: {
    width: "100%",
    aspectRatio: 16 / 9,
  },
  pickImage: {
    width: "100%",
    height: "100%",
  },
  eyebrowBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  pickBody: {
    padding: Spacing.lg,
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
  tileRow: {
    marginTop: Spacing.md,
  },
  tileRowContent: {
    paddingRight: Spacing.lg,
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
