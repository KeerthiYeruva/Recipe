import { beforeEach, describe, expect, it, vi } from "vitest";

import { saveMeal } from "../services/meal.service";
import { shareMealAction } from "./share-meal.action";

vi.mock("../services/meal.service", () => ({ saveMeal: vi.fn() }));

function validForm() {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    title: "Cake",
    summary: "Dessert",
    instructions: "Mix",
    ingredients: "Flour",
    category: "Dessert",
    prep_time: "5",
    servings: "2",
    difficulty: "Easy",
    calories: "100",
    name: "Chef",
    email: "chef@example.com",
  }))
    form.set(key, value);
  form.set("image", new File(["image"], "cake.png", { type: "image/png" }));
  return form;
}

describe("shareMealAction", () => {
  beforeEach(() => vi.resetAllMocks());

  it("saves the recipe before reporting success", async () => {
    vi.mocked(saveMeal).mockResolvedValue("cake");
    const result = await shareMealAction({ status: "", errors: [] }, validForm());
    expect(result.status).toBe("success");
    expect(saveMeal).toHaveBeenCalledOnce();
  });

  it("returns an error when persistence fails", async () => {
    vi.mocked(saveMeal).mockRejectedValue(new Error("database unavailable"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const result = await shareMealAction({ status: "", errors: [] }, validForm());
      expect(result.status).toBe("error");
    } finally {
      log.mockRestore();
    }
  });
});
