import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { PressableScale } from "@/components/ui/pressable-scale";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import { useFavorites } from "@/hooks/use-favorites";
import { fetchMealById, type MealDetail } from "@/services/meal-db";
import { parseInstructionSteps } from "@/utils/parse-instructions";

type Slide =
  | { key: string; kind: "ingredients" }
  | { key: string; kind: "step"; stepNumber: number; text: string };

export default function RecipeSliderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { toggleFavorite, isFavorite } = useFavorites();

  const [recipe, setRecipe] = useState<MealDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const listRef = useRef<FlatList<Slide>>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadRecipe() {
      if (!id) return;
      try {
        setLoading(true);
        setError("");
        const meal = await fetchMealById(id);
        if (!isMounted) return;
        if (meal) {
          setRecipe(meal);
        } else {
          setError("This recipe could not be loaded right now.");
        }
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : "Unable to load recipe.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void loadRecipe();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const slides = useMemo<Slide[]>(() => {
    if (!recipe) return [];
    const steps = parseInstructionSteps(recipe.strInstructions ?? "");
    return [
      { key: "ingredients", kind: "ingredients" },
      ...steps.map((text, index) => ({
        key: `step-${index}`,
        kind: "step" as const,
        stepNumber: index + 1,
        text,
      })),
    ];
  }, [recipe]);

  function toggleIngredient(name: string) {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  }

  function goToIndex(index: number) {
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    listRef.current?.scrollToOffset({ offset: clamped * width, animated: true });
    setActiveIndex(clamped);
  }

  function handleMomentumScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  }

  const isLastSlide = activeIndex === slides.length - 1;

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.iconButton, { backgroundColor: colors.surfaceElevated }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>

        {recipe ? (
          <View style={styles.headerCenter}>
            <Image source={{ uri: recipe.strMealThumb }} style={styles.headerThumb} />
            <ThemedText type="defaultSemiBold" numberOfLines={1} style={styles.headerTitle}>
              {recipe.strMeal}
            </ThemedText>
          </View>
        ) : (
          <View style={styles.headerCenter} />
        )}

        <Pressable
          onPress={() => recipe && toggleFavorite(recipe)}
          style={[styles.iconButton, { backgroundColor: colors.surfaceElevated }]}
        >
          <Ionicons
            name={recipe && isFavorite(recipe.idMeal) ? "heart" : "heart-outline"}
            size={20}
            color={colors.primary}
          />
        </Pressable>
      </View>

      {error ? (
        <View style={styles.centerFill}>
          <ThemedText style={{ color: colors.error, textAlign: "center" }}>{error}</ThemedText>
        </View>
      ) : loading || !recipe ? (
        <View style={styles.centerFill}>
          <ThemedText>Loading recipe…</ThemedText>
        </View>
      ) : (
        <>
          <FlatList
            ref={listRef}
            data={slides}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.key}
            onMomentumScrollEnd={handleMomentumScrollEnd}
            renderItem={({ item }) => (
              <View style={{ width }}>
                {item.kind === "ingredients" ? (
                  <ScrollView
                    contentContainerStyle={[
                      styles.slideContent,
                      { paddingBottom: insets.bottom + 120 },
                    ]}
                  >
                    <ThemedText type="title" style={styles.slideTitle}>
                      Ingredients
                    </ThemedText>
                    <ThemedText style={[styles.slideSubtitle, { color: colors.textMuted }]}>
                      Tap an item to check it off as you prep
                    </ThemedText>

                    <View style={styles.ingredientList}>
                      {recipe.ingredients.map((ingredient, index) => {
                        const key = `${ingredient.name}-${index}`;
                        const isChecked = checked.has(key);
                        return (
                          <Pressable
                            key={key}
                            onPress={() => toggleIngredient(key)}
                            style={[
                              styles.ingredientRow,
                              { backgroundColor: colors.surfaceElevated },
                            ]}
                          >
                            <View
                              style={[
                                styles.checkbox,
                                {
                                  borderColor: isChecked ? colors.primary : colors.border,
                                  backgroundColor: isChecked ? colors.primary : "transparent",
                                },
                              ]}
                            >
                              {isChecked ? (
                                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                              ) : null}
                            </View>
                            <ThemedText
                              style={[
                                styles.ingredientText,
                                isChecked && { textDecorationLine: "line-through", opacity: 0.5 },
                              ]}
                            >
                              {ingredient.name}
                            </ThemedText>
                            <ThemedText style={{ color: colors.textMuted, fontSize: 13 }}>
                              {ingredient.measure}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  </ScrollView>
                ) : (
                  <View style={[styles.slideContent, styles.stepSlide]}>
                    <View style={[styles.stepBadge, { backgroundColor: colors.primaryMuted }]}>
                      <ThemedText style={[styles.stepBadgeText, { color: colors.primary }]}>
                        {item.stepNumber}
                      </ThemedText>
                    </View>
                    <ThemedText style={[styles.stepLabel, { color: colors.textMuted }]}>
                      STEP {item.stepNumber} OF {slides.length - 1}
                    </ThemedText>
                    <ThemedText style={styles.stepText}>{item.text}</ThemedText>
                  </View>
                )}
              </View>
            )}
          />

          <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
            <View style={styles.dots}>
              {slides.map((slide, index) => (
                <Pressable key={slide.key} onPress={() => goToIndex(index)} hitSlop={6}>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor: index === activeIndex ? colors.primary : colors.border,
                        width: index === activeIndex ? 18 : 6,
                      },
                    ]}
                  />
                </Pressable>
              ))}
            </View>

            <View style={styles.footerButtons}>
              <Pressable
                onPress={() => goToIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                style={[
                  styles.navButton,
                  { backgroundColor: colors.surfaceElevated, opacity: activeIndex === 0 ? 0.4 : 1 },
                ]}
              >
                <Ionicons name="chevron-back" size={20} color={colors.text} />
              </Pressable>

              <PressableScale
                onPress={() => (isLastSlide ? router.back() : goToIndex(activeIndex + 1))}
                style={[styles.primaryButton, { backgroundColor: colors.primary }]}
              >
                <ThemedText style={styles.primaryButtonText}>
                  {isLastSlide ? "Finish" : activeIndex === 0 ? "Start cooking" : "Next step"}
                </ThemedText>
              </PressableScale>
            </View>
          </View>
        </>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    justifyContent: "center",
  },
  headerThumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  headerTitle: {
    flexShrink: 1,
  },
  centerFill: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  slideContent: {
    padding: Spacing.lg,
  },
  slideTitle: {
    fontSize: 26,
    marginBottom: 4,
  },
  slideSubtitle: {
    fontSize: 14,
    marginBottom: Spacing.lg,
  },
  ingredientList: {
    gap: Spacing.sm,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  ingredientText: {
    flex: 1,
  },
  stepSlide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  stepBadgeText: {
    fontSize: 26,
    fontWeight: "800",
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  stepText: {
    fontSize: 20,
    lineHeight: 30,
    textAlign: "center",
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.md,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  footerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    flex: 1,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
});
