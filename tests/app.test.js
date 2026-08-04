import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadApp } from "./helpers.js";

let app;
let recipes;

function setLocation(search) {
  window.history.replaceState({}, "", `/recipe.html${search}`);
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = "";
  setLocation("");
  ({ app, recipes } = loadApp());
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("favorites storage", () => {
  it("returns an empty list when nothing is stored", () => {
    expect(app.getFavorites()).toEqual([]);
  });

  it("returns an empty list when the stored value is corrupted", () => {
    localStorage.setItem(app.FAVORITES_KEY, "{not json");
    expect(app.getFavorites()).toEqual([]);
  });

  it("persists favorites as JSON", () => {
    app.saveFavorites(["carbonara", "alfredo"]);
    expect(JSON.parse(localStorage.getItem(app.FAVORITES_KEY))).toEqual([
      "carbonara",
      "alfredo"
    ]);
    expect(app.getFavorites()).toEqual(["carbonara", "alfredo"]);
  });

  it("adds and removes an id when toggled", () => {
    app.toggleFavorite("carbonara");
    expect(app.getFavorites()).toEqual(["carbonara"]);
    app.toggleFavorite("alfredo");
    expect(app.getFavorites()).toEqual(["carbonara", "alfredo"]);
    app.toggleFavorite("carbonara");
    expect(app.getFavorites()).toEqual(["alfredo"]);
  });
});

describe("ratings storage", () => {
  it("returns an empty map when nothing is stored", () => {
    expect(app.getRatings()).toEqual({});
  });

  it("returns an empty map when the stored value is corrupted", () => {
    localStorage.setItem(app.RATINGS_KEY, "nope");
    expect(app.getRatings()).toEqual({});
  });

  it("keeps previous ratings and overwrites the same recipe", () => {
    app.saveRating("carbonara", 4);
    app.saveRating("alfredo", 2);
    app.saveRating("carbonara", 5);
    expect(app.getRatings()).toEqual({ carbonara: 5, alfredo: 2 });
  });
});

describe("starsMarkup", () => {
  it("renders five buttons, none active without a rating", () => {
    const html = app.starsMarkup("carbonara");
    expect(html.match(/data-rate="\d"/g)).toHaveLength(5);
    expect(html).not.toContain("star active");
  });

  it("marks only the stars up to the saved rating as active", () => {
    app.saveRating("carbonara", 3);
    const html = app.starsMarkup("carbonara");
    expect(html.match(/class="star active"/g)).toHaveLength(3);
    expect(html).toContain('data-id="carbonara"');
  });
});

describe("buildCard", () => {
  it("renders recipe details and the default favorite label", () => {
    const html = app.buildCard(recipes[0]);
    expect(html).toContain(recipes[0].name);
    expect(html).toContain(`recipe.html?id=${recipes[0].id}`);
    expect(html).toContain("Adauga la favorite");
    expect(html).not.toContain("fav-btn saved");
  });

  it("marks the card as saved when the recipe is a favorite", () => {
    app.saveFavorites([recipes[0].id]);
    const html = app.buildCard(recipes[0]);
    expect(html).toContain("fav-btn saved");
    expect(html).toContain("In favorite");
  });
});

describe("categoriesFromData", () => {
  it("starts with 'Toate', deduplicates categories and ends with '15 min'", () => {
    const categories = app.categoriesFromData();
    expect(categories[0]).toBe("Toate");
    expect(categories.at(-1)).toBe("15 min");
    expect(new Set(categories).size).toBe(categories.length);
    for (const recipe of recipes) {
      expect(categories).toContain(recipe.category);
    }
  });
});

describe("filterRecipes", () => {
  it("returns everything for the default state", () => {
    expect(app.filterRecipes()).toHaveLength(recipes.length);
  });

  it("filters by category", () => {
    app.state.category = "Carbonara";
    expect(app.filterRecipes().map((r) => r.id)).toEqual(["carbonara"]);
  });

  it("treats '15 min' as a prep time filter", () => {
    app.state.category = "15 min";
    const filtered = app.filterRecipes();
    expect(filtered.length).toBeGreaterThan(0);
    for (const recipe of filtered) {
      expect(recipe.prepTime).toContain("15");
    }
  });

  it("matches the query against name, description and ingredients", () => {
    app.state.query = "  BOLOGNESE ";
    expect(app.filterRecipes().map((r) => r.id)).toContain("bolognese");

    app.state.query = "legume crocante";
    expect(app.filterRecipes().map((r) => r.id)).toEqual(["vegetarian"]);

    app.state.query = "pancetta";
    expect(app.filterRecipes().map((r) => r.id)).toEqual(["carbonara"]);
  });

  it("combines category and query filters", () => {
    app.state.category = "Alfredo";
    app.state.query = "carbonara";
    expect(app.filterRecipes()).toEqual([]);
  });
});

describe("portionIngredients", () => {
  it("scales quantities by the servings factor", () => {
    const items = app.portionIngredients(
      [{ name: "Spaghetti", qty: 200, unit: "g" }],
      4,
      2
    );
    expect(items).toEqual(["<li>400 g Spaghetti</li>"]);
  });

  it("rounds scaled quantities to two decimals", () => {
    const items = app.portionIngredients(
      [{ name: "Galbenusuri", qty: 3, unit: "buc" }],
      2,
      3
    );
    expect(items).toEqual(["<li>2 buc Galbenusuri</li>"]);
  });
});

describe("rendering", () => {
  it("does nothing when the host element is missing", () => {
    expect(() => {
      app.renderTop();
      app.renderRecipes();
      app.renderCategoryChips();
      app.renderRecipeDetails();
    }).not.toThrow();
  });

  it("renders the top grid sorted by rating", () => {
    document.body.innerHTML = '<div id="top-grid"></div>';
    app.saveRating("lasagna", 5);
    app.renderTop();
    const names = [...document.querySelectorAll("#top-grid h3")].map(
      (el) => el.textContent
    );
    expect(names[0]).toBe("Lasagna Classica");
    expect(names).toHaveLength(recipes.length);
  });

  it("renders a placeholder when no recipe matches", () => {
    document.body.innerHTML = '<div id="recipes-grid"></div>';
    app.state.query = "sushi";
    app.renderRecipes();
    expect(document.getElementById("recipes-grid").textContent).toContain(
      "Nu exista retete"
    );
  });

  it("marks the active category chip", () => {
    document.body.innerHTML = '<div id="category-chips"></div>';
    app.state.category = "Lasagna";
    app.renderCategoryChips();
    const active = document.querySelector("#category-chips .chip.active");
    expect(active.getAttribute("data-category")).toBe("Lasagna");
  });

  it("renders the recipe from the id query parameter", () => {
    document.body.innerHTML = '<div id="recipe-view"></div>';
    setLocation("?id=alfredo");
    app.renderRecipeDetails();
    const view = document.getElementById("recipe-view");
    expect(view.querySelector("h2").textContent).toBe("Fettuccine Alfredo");
    expect(view.querySelectorAll(".steps li")).toHaveLength(5);
    expect(view.querySelectorAll(".rating-stars .star")).toHaveLength(5);
  });

  it("falls back to the first recipe for an unknown id", () => {
    document.body.innerHTML = '<div id="recipe-view"></div>';
    setLocation("?id=does-not-exist");
    app.renderRecipeDetails();
    expect(document.querySelector("#recipe-view h2").textContent).toBe(
      recipes[0].name
    );
  });

  it("scales the ingredient list with the servings parameter", () => {
    document.body.innerHTML = '<div id="recipe-view"></div>';
    setLocation("?id=carbonara&servings=4");
    app.renderRecipeDetails();
    const first = document.querySelector("#recipe-view .info-list li");
    expect(first.textContent).toBe("400 g Spaghetti");
  });
});

describe("wireGlobalClicks", () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<div id="top-grid"></div><div id="recipes-grid"></div><div id="category-chips"></div><div id="recipe-view"></div>';
    app.wireGlobalClicks();
  });

  it("toggles a favorite when a favorite button is clicked", () => {
    app.renderRecipes();
    document.querySelector('[data-fav="carbonara"]').click();
    expect(app.getFavorites()).toEqual(["carbonara"]);
    document.querySelector('[data-fav="carbonara"]').click();
    expect(app.getFavorites()).toEqual([]);
  });

  it("updates the state and re-renders when a category chip is clicked", () => {
    app.renderCategoryChips();
    document.querySelector('[data-category="Lasagna"]').click();
    expect(app.state.category).toBe("Lasagna");
    expect(document.querySelectorAll("#recipes-grid .card")).toHaveLength(1);
  });

  it("saves the rating when a star is clicked", () => {
    setLocation("?id=carbonara");
    app.renderRecipeDetails();
    document.querySelectorAll(".rating-stars .star")[3].click();
    expect(app.getRatings()).toEqual({ carbonara: 4 });
    expect(
      document.querySelectorAll(".rating-stars .star.active")
    ).toHaveLength(4);
  });
});

describe("randomRecipe", () => {
  it("navigates to a recipe chosen at random", () => {
    const location = { href: "" };
    vi.spyOn(window, "location", "get").mockReturnValue(location);
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    app.randomRecipe();
    expect(location.href).toBe(`recipe.html?id=${recipes.at(-1).id}`);
  });
});

describe("init", () => {
  it("renders the top grid on the home page", () => {
    document.body.dataset.page = "home";
    document.body.innerHTML = '<div id="top-grid"></div>';
    app.init();
    expect(document.querySelectorAll("#top-grid .card")).toHaveLength(
      recipes.length
    );
  });

  it("wires search and the random button on the recipes page", () => {
    document.body.dataset.page = "recipes";
    document.body.innerHTML =
      '<input id="search-input" /><button id="random-btn"></button><div id="category-chips"></div><div id="recipes-grid"></div>';
    app.init();
    expect(document.querySelectorAll("#recipes-grid .card")).toHaveLength(
      recipes.length
    );

    const search = document.getElementById("search-input");
    search.value = "lasagna";
    search.dispatchEvent(new Event("input"));
    expect(app.state.query).toBe("lasagna");
    expect(document.querySelectorAll("#recipes-grid .card")).toHaveLength(1);
  });

  it("renders the recipe details on the recipe page", () => {
    document.body.dataset.page = "recipe";
    document.body.innerHTML = '<div id="recipe-view"></div>';
    setLocation("?id=bolognese");
    app.init();
    expect(document.querySelector("#recipe-view h2").textContent).toBe(
      "Tagliatelle Bolognese"
    );
  });

  it("renders nothing for an unknown page", () => {
    document.body.dataset.page = "contact";
    document.body.innerHTML = '<div id="top-grid"></div>';
    app.init();
    expect(document.getElementById("top-grid").innerHTML).toBe("");
  });
});
