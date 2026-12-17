import { describe, expect, it } from "vitest";

import { validateMealForm } from "./meal.validator";
import type { MealFormInput } from "../types/meal.types";

const validMeal = (): MealFormInput => ({
  title: "  Oats Bowl  ",
  summary: "Fast breakfast",
  instructions: "Mix and serve",
  ingredients: "1 cup oats\n1/2 cup milk",
  image: new File(["image"], "oats.jpg", { type: "image/jpeg" }),
  category: "Breakfast",
  prep_time: "5",
  servings: "2",
  difficulty: "Easy",
  calories: "320",
  creator: "Keerthi",
  creator_email: "keerthi@example.com",
});

describe("validateMealForm", () => {
  it("returns normalized data for a valid meal", () => {
    const result = validateMealForm(validMeal());

    expect(result.errors).toEqual([]);
    expect(result.data).toMatchObject({
      title: "Oats Bowl",
      ingredients: JSON.stringify(["1 cup oats", "1/2 cup milk"]),
      prep_time: 5,
      servings: 2,
      calories: 320,
      creator_email: "keerthi@example.com",
    });
  });

  it("collects validation errors for missing and invalid fields", () => {
    const result = validateMealForm({
      ...validMeal(),
      title: "",
      ingredients: "",
      image: null,
      prep_time: "0",
      creator_email: "not-an-email",
    });

    expect(result.data).toBeUndefined();
    expect(result.errors).toEqual(
      expect.arrayContaining([
        "Title is required.",
        "At least one ingredient is required.",
        "Prep time must be a whole number between 1 and 2147483647.",
        "Invalid email format.",
        "Image is required.",
      ])
    );
  });

  it("rejects unsupported image types", () => {
    const result = validateMealForm({
      ...validMeal(),
      image: new File(["data"], "file.txt", { type: "text/plain" }),
    });

    expect(result.errors).toContain("Image must be a JPEG or PNG.");
  });

  it("rejects values that do not fit the database schema", () => {
    const result = validateMealForm({
      ...validMeal(),
      title: "x".repeat(256),
      category: "Other",
      difficulty: "Unknown",
      servings: "1.5",
    });
    expect(result.errors).toEqual(
      expect.arrayContaining([
        "Title, creator name, and email must each be 255 characters or fewer.",
        "Choose a valid category.",
        "Choose a valid difficulty.",
        "Servings must be a whole number between 1 and 2147483647.",
      ])
    );
  });
});
