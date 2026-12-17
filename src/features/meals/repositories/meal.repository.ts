import { query, queryOne } from "@/core/db/postgres";
import slugify from "slugify";

import type { Meal, PersistedMealInput } from "../types/meal.types";
import type { MealQuickFilter, MealSortOption } from "../constants/meal.constants";
import { STATIC_MEALS } from "../data/static-meals";
import { filterByQuickFilter, filterMeals } from "../utils/meal-filters";
import { sortMeals } from "../utils/meal-sorters";

const mealColumns =
  "id, title, slug, image, summary, instructions, ingredients::text AS ingredients, category, prep_time, servings, difficulty, calories, creator";

export interface MealSearch {
  search: string;
  category: string;
  quick: MealQuickFilter;
  sort: MealSortOption;
  page: number;
}

const pageSize = 12;

export async function getMealsPage(search: MealSearch) {
  const { category, quick, sort, page } = search;
  const searchText = search.search.trim();
  const params = [searchText, category === "All" ? "" : category, quick];
  const where = `WHERE
    ($1 = '' OR POSITION(LOWER($1) IN LOWER(CONCAT_WS(' ', title, creator, category, ingredients::text))) > 0)
    AND ($2 = '' OR category = $2)
    AND ($3 = 'all' OR ($3 = 'under-10' AND prep_time <= 10)
      OR ($3 = 'easy' AND difficulty = 'Easy') OR ($3 = 'under-300' AND calories <= 300))`;
  const order = {
    newest: "id DESC",
    oldest: "id ASC",
    "title-asc": "title ASC, id ASC",
    "title-desc": "title DESC, id DESC",
  }[sort];

  try {
    const counts = await queryOne<{ filtered: number; total: number; quick: number }>(
      `SELECT COUNT(*) FILTER (${where})::int AS filtered, COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE prep_time <= 10)::int AS quick FROM meals`,
      params
    );
    if (!counts) throw new Error("Recipe counts query returned no result.");
    const totalPages = Math.max(1, Math.ceil(counts.filtered / pageSize));
    const currentPage = Math.min(page, totalPages);
    const meals = await query<Meal>(
      `SELECT ${mealColumns} FROM meals ${where} ORDER BY ${order} LIMIT $4 OFFSET $5`,
      [...params, pageSize, (currentPage - 1) * pageSize]
    );
    return {
      meals,
      filtered: counts.filtered,
      total: counts.total,
      quick: counts.quick,
      page: currentPage,
      totalPages,
      offline: false,
    };
  } catch (error) {
    console.error("Failed to browse meals, falling back to static data:", error);
    const filtered = sortMeals(
      filterByQuickFilter(filterMeals(STATIC_MEALS, category, searchText), quick),
      sort
    );
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    return {
      meals: filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
      filtered: filtered.length,
      total: STATIC_MEALS.length,
      quick: STATIC_MEALS.filter((meal) => meal.prep_time <= 10).length,
      page: currentPage,
      totalPages,
      offline: true,
    };
  }
}

export async function getMealsFromDatabase(): Promise<Meal[]> {
  return query<Meal>(
    `SELECT ${mealColumns} FROM meals ORDER BY created_at DESC, id DESC`
  );
}

export async function getMeals(): Promise<{ meals: Meal[]; offline: boolean }> {
  try {
    return { meals: await getMealsFromDatabase(), offline: false };
  } catch (error) {
    console.error(
      "Failed to fetch meals, falling back to static data:",
      error instanceof Error ? error.message : error
    );
    return { meals: STATIC_MEALS, offline: true };
  }
}

export async function getMealBySlug(
  slug: string
): Promise<{ meal: Meal | null; offline: boolean }> {
  try {
    return {
      meal: await queryOne<Meal>(`SELECT ${mealColumns} FROM meals WHERE slug = $1`, [
        slug,
      ]),
      offline: false,
    };
  } catch (error) {
    console.error(
      "Failed to fetch meal by slug, falling back to static data:",
      error instanceof Error ? error.message : error
    );
    const meal = STATIC_MEALS.find((item) => item.slug === slug);
    if (!meal) throw error;
    return { meal, offline: true };
  }
}

export async function createMeal(meal: PersistedMealInput): Promise<string> {
  const baseSlug =
    slugify(meal.title, { lower: true, strict: true }).slice(0, 230) || "recipe";
  for (let count = 0; count < 100; count++) {
    const slug = count === 0 ? baseSlug : `${baseSlug}-${count}`;
    const inserted = await queryOne<{ slug: string }>(
      `
      INSERT INTO meals (
        title, slug, image, summary, instructions, ingredients,
        category, prep_time, servings, difficulty, calories, creator, creator_email
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      ON CONFLICT (slug) DO NOTHING
      RETURNING slug
      `,
      [
        meal.title,
        slug,
        meal.image,
        meal.summary,
        meal.instructions,
        meal.ingredients || JSON.stringify([]),
        meal.category,
        meal.prep_time,
        meal.servings,
        meal.difficulty,
        meal.calories,
        meal.creator,
        meal.creator_email,
      ]
    );
    if (inserted) return inserted.slug;
  }
  throw new Error("Could not allocate a unique recipe slug.");
}
