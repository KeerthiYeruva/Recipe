import { beforeEach, describe, expect, it, vi } from "vitest";

import { query, queryOne } from "@/core/db/postgres";
import { createMeal, getMealBySlug, getMealsPage } from "./meal.repository";
import type { PersistedMealInput } from "../types/meal.types";

vi.mock("@/core/db/postgres", () => ({
  query: vi.fn(),
  queryOne: vi.fn(),
}));

const search = {
  search: "corn",
  category: "All",
  quick: "all",
  sort: "newest",
  page: 1,
} as const;

describe("meal repository", () => {
  beforeEach(() => vi.resetAllMocks());

  it("uses parameterized server-side filtering and clamps out-of-range pages", async () => {
    vi.mocked(queryOne).mockResolvedValueOnce({ filtered: 13, total: 20, quick: 10 });
    vi.mocked(query).mockResolvedValueOnce([]);

    const result = await getMealsPage({ ...search, page: 99 });

    expect(result).toMatchObject({
      filtered: 13,
      totalPages: 2,
      page: 2,
      offline: false,
    });
    expect(vi.mocked(query).mock.calls[0][1]).toEqual(["corn", "", "all", 12, 12]);
    expect(vi.mocked(query).mock.calls[0][0]).toContain(
      "ingredients::text AS ingredients"
    );
    expect(vi.mocked(query).mock.calls[0][0]).not.toContain("creator_email");
  });

  it("returns the second database page with the correct offset", async () => {
    vi.mocked(queryOne).mockResolvedValueOnce({ filtered: 13, total: 13, quick: 13 });
    vi.mocked(query).mockResolvedValueOnce([
      { id: 1, title: "Last recipe", slug: "last-recipe" },
    ]);

    const result = await getMealsPage({ ...search, search: "", page: 2 });

    expect(result).toMatchObject({ page: 2, totalPages: 2, filtered: 13 });
    expect(result.meals).toHaveLength(1);
    expect(vi.mocked(query).mock.calls[0][1]).toEqual(["", "", "all", 12, 12]);
  });

  it("returns explicitly marked filtered offline results after a database failure", async () => {
    vi.mocked(queryOne).mockRejectedValueOnce(new Error("database unavailable"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const result = await getMealsPage(search);
      expect(result.offline).toBe(true);
      expect(result.meals).toHaveLength(1);
      expect(result.meals[0].title).toContain("(Offline)");
    } finally {
      log.mockRestore();
    }
  });

  it("does not turn a database outage into a false missing-recipe response", async () => {
    vi.mocked(queryOne).mockRejectedValueOnce(new Error("database unavailable"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await expect(getMealBySlug("real-slug")).rejects.toThrow("database unavailable");
    } finally {
      log.mockRestore();
    }
  });

  it("retries a slug rejected by the database uniqueness constraint", async () => {
    vi.mocked(queryOne)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ slug: "cake-1" });
    const meal: PersistedMealInput = {
      title: "Cake",
      image: "https://example.test/image.webp",
      summary: "Cake",
      instructions: "Mix",
      ingredients: "[]",
      category: "Dessert",
      prep_time: 5,
      servings: 1,
      difficulty: "Easy",
      calories: 100,
      creator: "Chef",
      creator_email: "chef@example.com",
    };
    await expect(createMeal(meal)).resolves.toBe("cake-1");
    expect(vi.mocked(queryOne).mock.calls[1][1]?.[1]).toBe("cake-1");
    expect(vi.mocked(queryOne).mock.calls[1][0]).toContain(
      "ON CONFLICT (slug) DO NOTHING"
    );
  });
});
