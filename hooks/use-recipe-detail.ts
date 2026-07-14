import { useState } from "react";

import { fetchMealById, type MealDetail } from "@/services/meal-db";

export function useRecipeDetail() {
  const [recipe, setRecipe] = useState<MealDetail | null>(null);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function open(id: string) {
    try {
      setLoading(true);
      setVisible(true);
      const meal = await fetchMealById(id);
      if (meal) {
        setRecipe(meal);
      } else {
        setError("This recipe could not be loaded right now.");
        setVisible(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load recipe details.");
      setVisible(false);
    } finally {
      setLoading(false);
    }
  }

  function close() {
    setVisible(false);
  }

  return { recipe, visible, loading, error, open, close };
}
