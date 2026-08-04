const FAVORITES_KEY = "pasta_paradise_favorites";
const RATINGS_KEY = "pasta_paradise_ratings";

const SERVINGS_OPTIONS = [2, 4];

const state = {
  category: "Toate",
  query: ""
};

function getFavorites() {
  return readStorage(FAVORITES_KEY, []);
}

function saveFavorites(ids) {
  writeStorage(FAVORITES_KEY, ids);
}

function toggleFavorite(recipeId) {
  const favorites = getFavorites();
  const updated = favorites.includes(recipeId)
    ? favorites.filter((id) => id !== recipeId)
    : [...favorites, recipeId];
  saveFavorites(updated);
}

function getRatings() {
  return readStorage(RATINGS_KEY, {});
}

function saveRating(recipeId, value) {
  const ratings = getRatings();
  ratings[recipeId] = value;
  writeStorage(RATINGS_KEY, ratings);
}

function starsMarkup(recipeId) {
  const rating = getRatings()[recipeId] || 0;
  let html = "";
  for (let i = 1; i <= 5; i += 1) {
    html += `<button class="star ${i <= rating ? "active" : ""}" data-rate="${i}" data-id="${recipeId}" aria-label="Rating ${i}">★</button>`;
  }
  return html;
}

function buildCard(recipe) {
  const favs = getFavorites();
  const saved = favs.includes(recipe.id);
  return `
    <article class="card">
      <img src="${recipe.image}" alt="${recipe.name}" />
      <div class="card-content">
        <h3>${recipe.name}</h3>
        <div class="meta">${recipe.category} • ${recipe.prepTime} • ${recipe.difficulty}</div>
        <p>${recipe.description}</p>
        <div class="actions">
          <a class="btn" href="${recipeUrl(recipe.id)}">Vezi reteta</a>
          ${favoriteButtonMarkup(recipe.id, saved)}
        </div>
      </div>
    </article>
  `;
}

function renderTop() {
  const topGrid = document.getElementById("top-grid");
  if (!topGrid) return;
  const ratings = getRatings();
  const sorted = [...recipes]
    .sort((a, b) => (ratings[b.id] || 0) - (ratings[a.id] || 0))
    .slice(0, 10);
  topGrid.innerHTML = sorted.map(buildCard).join("");
}

function categoriesFromData() {
  const base = recipes.map((r) => r.category);
  return ["Toate", ...new Set(base), "15 min"];
}

function filterRecipes() {
  return recipes.filter((r) => {
    const inCategory =
      state.category === "Toate"
        ? true
        : state.category === "15 min"
          ? r.prepTime.includes("15")
          : r.category === state.category;
    const q = state.query.trim().toLowerCase();
    const inText =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.ingredients.some((ing) => ing.name.toLowerCase().includes(q));
    return inCategory && inText;
  });
}

function renderCategoryChips() {
  const wrap = document.getElementById("category-chips");
  if (!wrap) return;
  wrap.innerHTML = categoriesFromData()
    .map((cat) => chipMarkup(cat, { active: state.category === cat }))
    .join("");
}

function renderRecipes() {
  const grid = document.getElementById("recipes-grid");
  if (!grid) return;
  const filtered = filterRecipes();
  grid.innerHTML =
    filtered.length > 0
      ? filtered.map(buildCard).join("")
      : "<p>Nu exista retete pentru filtrul selectat.</p>";
}

function wireGlobalClicks() {
  document.addEventListener("click", (e) => {
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      const id = favBtn.getAttribute("data-fav");
      toggleFavorite(id);
      renderTop();
      renderRecipes();
      return;
    }

    const catBtn = e.target.closest("[data-category]");
    if (catBtn) {
      state.category = catBtn.getAttribute("data-category");
      renderCategoryChips();
      renderRecipes();
      return;
    }

    const starBtn = e.target.closest("[data-rate]");
    if (starBtn) {
      const recipeId = starBtn.getAttribute("data-id");
      const value = Number(starBtn.getAttribute("data-rate"));
      saveRating(recipeId, value);
      renderRecipeDetails();
      renderTop();
    }
  });
}

function randomRecipe() {
  const randomIndex = Math.floor(Math.random() * recipes.length);
  window.location.href = recipeUrl(recipes[randomIndex].id);
}

function portionIngredients(ingredients, target, base) {
  const factor = target / base;
  return ingredients.map((item) => {
    const value = Number((item.qty * factor).toFixed(2));
    return `<li>${value} ${item.unit} ${item.name}</li>`;
  });
}

function renderRecipeDetails() {
  const host = document.getElementById("recipe-view");
  if (!host) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || recipes[0].id;
  const recipe = recipes.find((r) => r.id === id) || recipes[0];
  const favSaved = getFavorites().includes(recipe.id);
  const selectedServings = Number(params.get("servings")) || recipe.servingsBase;

  const ingredientsHTML = portionIngredients(
    recipe.ingredients,
    selectedServings,
    recipe.servingsBase
  ).join("");

  host.innerHTML = `
    <article class="recipe-layout">
      <section class="panel">
        <img class="hero-img" src="${recipe.image}" alt="${recipe.name}" />
        <h2>${recipe.name}</h2>
        <p>${recipe.description}</p>
        <p><strong>Timp:</strong> ${recipe.prepTime} | <strong>Dificultate:</strong> ${recipe.difficulty} | <strong>Calorii:</strong> ${recipe.calories}</p>
        <div class="actions">
          ${favoriteButtonMarkup(recipe.id, favSaved)}
          <a class="btn" href="recipes.html">Inapoi la retete</a>
        </div>
      </section>
      <section class="panel">
        <h3>Ingrediente</h3>
        <p>Calculator de portii:</p>
        <div class="actions servings-switch">
          ${SERVINGS_OPTIONS.map((servings) =>
            chipMarkup(`${servings} persoane`, {
              tag: "a",
              active: selectedServings === servings,
              href: recipeUrl(recipe.id, servings)
            })
          ).join("")}
        </div>
        <ul class="info-list">${ingredientsHTML}</ul>
        <h3>Pasi de executie</h3>
        <ol class="steps">${recipe.steps.map((step) => `<li>${step}</li>`).join("")}</ol>
        <h3>Rating</h3>
        <div class="rating-stars">${starsMarkup(recipe.id)}</div>
      </section>
    </article>
  `;
}

function initHome() {
  renderTop();
}

function initRecipesPage() {
  const search = document.getElementById("search-input");
  const randomBtn = document.getElementById("random-btn");
  renderCategoryChips();
  renderRecipes();

  search?.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderRecipes();
  });
  randomBtn?.addEventListener("click", randomRecipe);
}

function initRecipePage() {
  renderRecipeDetails();
}

function init() {
  wireGlobalClicks();
  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "recipes") initRecipesPage();
  if (page === "recipe") initRecipePage();
}

init();
