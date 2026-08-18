import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";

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
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (visible && recipe) {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  }, [visible, recipe]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View style={[styles.card, { backgroundColor: colors.background }]}>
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
            <ScrollView ref={scrollRef} contentContainerStyle={styles.content}>
              <Image source={{ uri: recipe.strMealThumb }} style={styles.image} />
              <ThemedText type="title" style={styles.title}>
                {recipe.strMeal}
              </ThemedText>
              <ThemedText style={[styles.meta, { color: colors.textMuted }]}>
                {recipe.strArea} • {recipe.strCategory}
              </ThemedText>
              <View style={styles.summaryRow}>
                <View style={[styles.summaryPill, { backgroundColor: colors.surfaceElevated }]}>
                  <Ionicons name="list-outline" size={14} color={colors.textMuted} />
                  <ThemedText style={{ color: colors.textMuted, fontSize: 13 }}>
                    {recipe.ingredients.length} ingredients
                  </ThemedText>
                </View>
              </View>

              <View style={styles.actionRow}>
                <PressableScale
                  onPress={onToggleFavorite}
                  style={[styles.favoriteButton, { backgroundColor: colors.surfaceElevated }]}
                >
                  <Ionicons
                    name={isFavorite ? "heart" : "heart-outline"}
                    size={18}
                    color={colors.primary}
                  />
                  <ThemedText style={[styles.favoriteButtonText, { color: colors.primary }]}>
                    {isFavorite ? "Saved" : "Save"}
                  </ThemedText>
                </PressableScale>

                <PressableScale
                  onPress={() => {
                    onClose();
                    router.push({
                      pathname: "/recipe/[id]",
                      params: { id: recipe.idMeal },
                    });
                  }}
                  style={[styles.viewRecipeButton, { backgroundColor: colors.primary }]}
                >
                  <ThemedText style={styles.viewRecipeButtonText}>View recipe</ThemedText>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </PressableScale>
              </View>
            </ScrollView>
          )}
        </View>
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
    maxHeight: "80%",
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
  summaryRow: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  summaryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  actionRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  favoriteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
  },
  favoriteButtonText: {
    fontWeight: "700",
  },
  viewRecipeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
  },
  viewRecipeButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
