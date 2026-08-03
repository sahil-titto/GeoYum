const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strCategory?: string;
  strArea?: string;
  strMealThumb: string;
}

export interface MealDetail extends MealSummary {
  strInstructions?: string;
  strTags?: string | null;
  strYoutube?: string | null;
  ingredients: Array<{ name: string; measure: string }>;
}

export interface CategoryItem {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export interface AreaItem {
  strArea: string;
  strCountry?: string;
}

export interface IngredientItem {
  idIngredient: string;
  strIngredient: string;
  strDescription: string;
}

function getJson<T>(endpoint: string): Promise<T> {
  return fetch(`${BASE_URL}${endpoint}`).then((response) => {
    if (!response.ok) {
      throw new Error('Unable to reach the MealDB API right now.');
    }

    return response.json() as Promise<T>;
  });
}

function normalizeMeal(meal: Record<string, string | null>): MealSummary {
  return {
    idMeal: meal.idMeal ?? '',
    strMeal: meal.strMeal ?? 'Untitled meal',
    strCategory: meal.strCategory ?? undefined,
    strArea: meal.strArea ?? undefined,
    strMealThumb: meal.strMealThumb ?? '',
  };
}

function normalizeMealDetail(meal: Record<string, string | null>): MealDetail {
  const ingredients = Array.from({ length: 20 }, (_, index) => {
    const name = meal[`strIngredient${index + 1}`];
    const measure = meal[`strMeasure${index + 1}`];
    if (!name || !name.trim()) {
      return null;
    }

    return {
      name: name.trim(),
      measure: measure?.trim() ? measure.trim() : 'to taste',
    };
  }).filter(Boolean) as Array<{ name: string; measure: string }>;

  return {
    idMeal: meal.idMeal ?? '',
    strMeal: meal.strMeal ?? 'Untitled meal',
    strCategory: meal.strCategory ?? undefined,
    strArea: meal.strArea ?? undefined,
    strMealThumb: meal.strMealThumb ?? '',
    strInstructions: meal.strInstructions ?? '',
    strTags: meal.strTags ?? null,
    strYoutube: meal.strYoutube ?? null,
    ingredients,
  };
}

export async function searchMeals(query: string): Promise<MealSummary[]> {
  const data = await getJson<{ meals: Array<Record<string, string | null>> | null }>(
    `/search.php?s=${encodeURIComponent(query)}`
  );

  return (data.meals ?? []).map(normalizeMeal);
}

export async function fetchMealById(id: string): Promise<MealDetail | null> {
  const data = await getJson<{ meals: Array<Record<string, string | null>> | null }>(
    `/lookup.php?i=${encodeURIComponent(id)}`
  );

  return data.meals?.[0] ? normalizeMealDetail(data.meals[0]) : null;
}

export async function fetchRandomMeal(): Promise<MealDetail | null> {
  const data = await getJson<{ meals: Array<Record<string, string | null>> | null }>('/random.php');

  return data.meals?.[0] ? normalizeMealDetail(data.meals[0]) : null;
}

export async function fetchCategories(): Promise<CategoryItem[]> {
  const data = await getJson<{ categories: CategoryItem[] | null }>('/categories.php');
  return data.categories ?? [];
}

export async function fetchAreas(): Promise<AreaItem[]> {
  const data = await getJson<{ meals: AreaItem[] | null }>('/list.php?a=list');
  const seen = new Set<string>();
  return (data.meals ?? []).filter((area) => {
    if (seen.has(area.strArea)) return false;
    seen.add(area.strArea);
    return true;
  });
}

export async function fetchIngredients(): Promise<IngredientItem[]> {
  const data = await getJson<{ meals: IngredientItem[] | null }>('/list.php?i=list');
  return data.meals ?? [];
}

export async function filterMealsByCategory(category: string): Promise<MealSummary[]> {
  const data = await getJson<{ meals: Array<Record<string, string | null>> | null }>(
    `/filter.php?c=${encodeURIComponent(category)}`
  );

  return (data.meals ?? []).map(normalizeMeal);
}

export async function filterMealsByArea(area: string): Promise<MealSummary[]> {
  const data = await getJson<{ meals: Array<Record<string, string | null>> | null }>(
    `/filter.php?a=${encodeURIComponent(area)}`
  );

  return (data.meals ?? []).map(normalizeMeal);
}

export async function filterMealsByIngredient(ingredient: string): Promise<MealSummary[]> {
  const data = await getJson<{ meals: Array<Record<string, string | null>> | null }>(
    `/filter.php?i=${encodeURIComponent(ingredient)}`
  );

  return (data.meals ?? []).map(normalizeMeal);
}

export function getIngredientImageUrl(ingredient: string): string {
  return `https://www.themealdb.com/images/ingredients/${encodeURIComponent(ingredient)}-small.png`;
}
