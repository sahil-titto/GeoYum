import { useEffect, useState } from "react";

import { fetchRandomMeal } from "@/services/meal-db";

const FALLBACK_IMAGES = [
  "https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg",
];

export function useHeroImages(count = 5) {
  const [images, setImages] = useState<string[]>(FALLBACK_IMAGES);

  useEffect(() => {
    let isMounted = true;

    async function loadImages() {
      try {
        const meals = await Promise.all(
          Array.from({ length: count }, () => fetchRandomMeal()),
        );

        if (!isMounted) return;

        const uniqueThumbs = Array.from(
          new Set(
            meals
              .map((meal) => meal?.strMealThumb)
              .filter((thumb): thumb is string => Boolean(thumb)),
          ),
        );

        if (uniqueThumbs.length > 0) {
          setImages(uniqueThumbs);
        }
      } catch {
        // Keep the fallback image on failure.
      }
    }

    void loadImages();

    return () => {
      isMounted = false;
    };
  }, [count]);

  return images;
}
