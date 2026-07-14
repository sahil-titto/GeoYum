import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, SlideInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { PressableScale } from "@/components/ui/pressable-scale";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import type { MealDetail } from "@/services/meal-db";

interface RecipeDetailModalProps {
  visible: boolean;
  onClose: () => void;
  loading: boolean;
  recipe: MealDetail | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function RecipeDetailModal({
  visible,
  onClose,
  loading,
  recipe,
  isFavorite,
  onToggleFavorite,
}: RecipeDetailModalProps) {
  const { colors } = useAppTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Animated.View
          entering={SlideInDown.duration(320)}
          style={[styles.card, { backgroundColor: colors.background }]}
        >
          <Pressable
            onPress={onClose}
            style={[styles.closeButton, { backgroundColor: colors.surfaceElevated }]}
          >
            <Ionicons name="close" size={20} color={colors.text} />
          </Pressable>

          {loading || !recipe ? (
            <View style={styles.loadingWrap}>
              <ThemedText style={{ textAlign: "center" }}>Loading recipe…</ThemedText>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.content}>
              <Image source={{ uri: recipe.strMealThumb }} style={styles.image} />
              <ThemedText type="title" style={styles.title}>
                {recipe.strMeal}
              </ThemedText>
              <ThemedText style={[styles.meta, { color: colors.textMuted }]}>
                {recipe.strArea} • {recipe.strCategory}
              </ThemedText>
              <PressableScale
                onPress={onToggleFavorite}
                style={[styles.favoriteButton, { backgroundColor: colors.primary }]}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={18}
                  color="#FFFFFF"
                />
                <ThemedText style={styles.favoriteButtonText}>
                  {isFavorite ? "Saved" : "Save recipe"}
                </ThemedText>
              </PressableScale>

              <ThemedText type="subtitle">Ingredients</ThemedText>
              <View style={styles.ingredientList}>
                {recipe.ingredients.map((ingredient, index) => (
                  <Animated.View
                    key={`${ingredient.name}-${index}`}
                    entering={FadeInDown.delay(index * 30).duration(250)}
                    style={[
                      styles.ingredientRow,
                      { backgroundColor: colors.surfaceElevated },
                    ]}
                  >
                    <View
                      style={[styles.ingredientDot, { backgroundColor: colors.accent }]}
                    />
                    <ThemedText style={styles.ingredientText}>
                      {ingredient.name}
                    </ThemedText>
                    <ThemedText style={{ color: colors.textMuted, fontSize: 13 }}>
                      {ingredient.measure}
                    </ThemedText>
                  </Animated.View>
                ))}
              </View>

              <ThemedText type="subtitle">How to make it</ThemedText>
              <ThemedText style={styles.body}>
                {recipe.strInstructions ||
                  "Instructions will appear here when available."}
              </ThemedText>
            </ScrollView>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  card: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
    minHeight: "85%",
  },
  closeButton: {
    alignSelf: "flex-end",
    padding: Spacing.sm,
    borderRadius: Radius.pill,
  },
  loadingWrap: {
    paddingVertical: Spacing.xl,
  },
  content: {
    paddingBottom: Spacing.xxl,
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: Radius.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  title: {
    marginBottom: 4,
  },
  meta: {
    marginBottom: Spacing.md,
  },
  favoriteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    alignSelf: "flex-start",
    marginBottom: Spacing.lg,
  },
  favoriteButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  body: {
    lineHeight: 20,
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  ingredientList: {
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    justifyContent: "space-between",
  },
  ingredientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  ingredientText: {
    flex: 1,
  },
});
