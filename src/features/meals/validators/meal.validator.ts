import type { CreateMealInput, MealFormInput } from "../types/meal.types";
import { MEAL_CATEGORIES, MEAL_DIFFICULTIES } from "../constants/meal.constants";

interface MealValidationResult {
  data?: CreateMealInput;
  errors: string[];
}

export function validateMealForm(meal: MealFormInput): MealValidationResult {
  const errors: string[] = [];
  const title = getRequiredText(meal.title, "Title is required.", errors);
  const summary = getRequiredText(meal.summary, "Summary is required.", errors);
  const instructions = getRequiredText(
    meal.instructions,
    "Instructions are required.",
    errors
  );
  const ingredients = getRequiredIngredients(meal.ingredients, errors);
  const category = getRequiredText(meal.category, "Category is required.", errors);
  const difficulty = getRequiredText(meal.difficulty, "Difficulty is required.", errors);
  const prepTime = getRequiredPositiveNumber(
    meal.prep_time,
    "Prep time must be a whole number between 1 and 2147483647.",
    errors
  );
  const servings = getRequiredPositiveNumber(
    meal.servings,
    "Servings must be a whole number between 1 and 2147483647.",
    errors
  );
  const calories = getRequiredPositiveNumber(
    meal.calories,
    "Calories must be a whole number between 1 and 2147483647.",
    errors
  );
  const creator = getRequiredText(meal.creator, "Creator name is required.", errors);
  const creatorEmail = getRequiredText(
    meal.creator_email,
    "Creator email is required.",
    errors
  );

  if (creatorEmail && !isValidEmail(creatorEmail)) {
    errors.push("Invalid email format.");
  }
  if (title.length > 255 || creator.length > 255 || creatorEmail.length > 255) {
    errors.push("Title, creator name, and email must each be 255 characters or fewer.");
  }
  if (category && !MEAL_CATEGORIES.some((item) => item === category)) {
    errors.push("Choose a valid category.");
  }
  if (difficulty && !MEAL_DIFFICULTIES.some((item) => item === difficulty)) {
    errors.push("Choose a valid difficulty.");
  }

  if (!(meal.image instanceof File) || meal.image.size === 0) {
    errors.push("Image is required.");
  } else {
    if (!["image/jpeg", "image/png"].includes(meal.image.type)) {
      errors.push("Image must be a JPEG or PNG.");
    }
    if (meal.image.size > 4 * 1024 * 1024) {
      errors.push("Image must be 4 MB or smaller.");
    }
  }

  if (errors.length > 0 || !(meal.image instanceof File)) {
    return { errors };
  }

  return {
    data: {
      title,
      summary,
      instructions,
      ingredients,
      image: meal.image,
      category,
      prep_time: prepTime,
      servings,
      difficulty,
      calories,
      creator,
      creator_email: creatorEmail,
    },
    errors: [],
  };
}

function getRequiredIngredients(
  value: FormDataEntryValue | null,
  errors: string[]
): string {
  if (typeof value !== "string") {
    errors.push("At least one ingredient is required.");
    return JSON.stringify([]);
  }

  const ingredients = value
    .split(/\r?\n/)
    .map((ingredient) => ingredient.trim())
    .filter(Boolean);

  if (ingredients.length === 0) {
    errors.push("At least one ingredient is required.");
  }

  return JSON.stringify(ingredients);
}

function getRequiredText(
  value: FormDataEntryValue | null,
  message: string,
  errors: string[]
): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(message);
    return "";
  }

  return value.trim();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getRequiredPositiveNumber(
  value: FormDataEntryValue | null,
  message: string,
  errors: string[]
): number {
  const numberValue = typeof value === "string" ? Number(value) : Number.NaN;

  if (!Number.isInteger(numberValue) || numberValue <= 0 || numberValue > 2147483647) {
    errors.push(message);
    return 0;
  }

  return numberValue;
}
