import xss from "xss";

import { uploadMealImage } from "@/core/blob/image.service";
import { createMeal } from "../repositories/meal.repository";
import type { CreateMealInput } from "../types/meal.types";

export async function saveMeal(meal: CreateMealInput): Promise<string> {
  const safeInstructions = xss(meal.instructions);
  const image = await uploadMealImage(meal.image, meal.title);

  try {
    return await createMeal({
      ...meal,
      instructions: safeInstructions,
      image: image.url,
    });
  } catch (error) {
    // A lost database response may mean the insert committed; retain the image for reconciliation.
    console.error(
      "Recipe insert failed; inspect uploaded image for reconciliation:",
      image.filename
    );
    throw error;
  }
}
