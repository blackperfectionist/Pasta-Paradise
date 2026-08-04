import { describe, expect, it } from "vitest";
import { loadApp } from "./helpers.js";

const { recipes } = loadApp();

describe("recipes data", () => {
  it("exposes a non-empty list", () => {
    expect(Array.isArray(recipes)).toBe(true);
    expect(recipes.length).toBeGreaterThan(0);
  });

  it("uses unique ids", () => {
    const ids = recipes.map((recipe) => recipe.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("defines every field used by the UI", () => {
    for (const recipe of recipes) {
      expect(typeof recipe.id).toBe("string");
      expect(typeof recipe.name).toBe("string");
      expect(typeof recipe.category).toBe("string");
      expect(typeof recipe.prepTime).toBe("string");
      expect(typeof recipe.difficulty).toBe("string");
      expect(typeof recipe.description).toBe("string");
      expect(recipe.image).toMatch(/^https?:\/\//);
      expect(typeof recipe.calories).toBe("number");
      expect(recipe.servingsBase).toBeGreaterThan(0);
      expect(recipe.steps.length).toBeGreaterThan(0);
    }
  });

  it("defines numeric quantities with a unit for every ingredient", () => {
    for (const recipe of recipes) {
      expect(recipe.ingredients.length).toBeGreaterThan(0);
      for (const ingredient of recipe.ingredients) {
        expect(typeof ingredient.name).toBe("string");
        expect(typeof ingredient.qty).toBe("number");
        expect(ingredient.qty).toBeGreaterThan(0);
        expect(ingredient.unit.length).toBeGreaterThan(0);
      }
    }
  });
});
