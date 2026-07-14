import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

import type { MealSummary } from "@/services/meal-db";

const STORAGE_KEY = "geoyum.favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useState<MealSummary[]>([]);

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (!isMounted || !stored) return;
      try {
        const parsed = JSON.parse(stored) as MealSummary[];
        setFavorites(parsed);
      } catch {
        // Ignore corrupted storage payloads.
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  function toggleFavorite(meal: MealSummary) {
    setFavorites((current) => {
      const alreadySaved = current.some((item) => item.idMeal === meal.idMeal);
      const next = alreadySaved
        ? current.filter((item) => item.idMeal !== meal.idMeal)
        : [...current, meal];

      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function isFavorite(idMeal: string) {
    return favorites.some((item) => item.idMeal === idMeal);
  }

  return { favorites, toggleFavorite, isFavorite };
}
