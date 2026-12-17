import { beforeEach, describe, expect, it, vi } from "vitest";

import { uploadMealImage } from "@/core/blob/image.service";
import { createMeal } from "../repositories/meal.repository";
import { saveMeal } from "./meal.service";

vi.mock("@/core/blob/image.service", () => ({ uploadMealImage: vi.fn() }));
vi.mock("../repositories/meal.repository", () => ({ createMeal: vi.fn() }));

describe("saveMeal", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("uploads the image and persists the recipe with sanitized instructions", async () => {
    vi.mocked(uploadMealImage).mockResolvedValue({
      url: "https://example.public.blob.vercel-storage.com/meals/cake.jpg",
      filename: "meals/cake.jpg",
    });
    vi.mocked(createMeal).mockResolvedValue("chocolate-cake");
    const image = new File(["image-bytes"], "cake.jpg", { type: "image/jpeg" });

    await expect(
      saveMeal({
        title: "Chocolate Cake",
        summary: "Quick dessert",
        instructions: "<script>alert('xss')</script>Mix well",
        ingredients: JSON.stringify(["1 cup flour"]),
        image,
        category: "Dessert",
        prep_time: 12,
        servings: 2,
        difficulty: "Easy",
        calories: 420,
        creator: "Chef",
        creator_email: "chef@example.com",
      })
    ).resolves.toBe("chocolate-cake");

    expect(uploadMealImage).toHaveBeenCalledWith(image, "Chocolate Cake");
    expect(vi.mocked(createMeal).mock.calls[0][0]).toMatchObject({
      image: "https://example.public.blob.vercel-storage.com/meals/cake.jpg",
      instructions: expect.not.stringContaining("<script>"),
    });
  });
});
