const FAVORITES_KEY = "pasta_paradise_favorites";
const RATINGS_KEY = "pasta_paradise_ratings";

const state = {
  category: "Toate",
  query: ""
};

const ALLOWED_SERVINGS = [2, 4];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getFavorites() {
  try {
    const parsed = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function saveFavorites(ids) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

function toggleFavorite(recipeId) {
  const favorites = getFavorites();
  const updated = favorites.includes(recipeId)
    ? favorites.filter((id) => id !== recipeId)
    : [...favorites, recipeId];
  saveFavorites(updated);
}

function getRatings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RATINGS_KEY));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean = {};
    for (const [id, value] of Object.entries(parsed)) {
      const numeric = Number(value);
      if (Number.isInteger(numeric) && numeric >= 1 && numeric <= 5) clean[id] = numeric;
    }
    return clean;
  } catch {
    return {};
  }
}

function saveRating(recipeId, value) {
  const numeric = Number(value);
  if (!Number.isInteger(numeric) || numeric < 1 || numeric > 5) return;
  const ratings = getRatings();
  ratings[recipeId] = numeric;
  localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
}

function starsMarkup(recipeId) {
  const rating = getRatings()[recipeId] || 0;
  let html = "";
  for (let i = 1; i <= 5; i += 1) {
    html += `<button class="star ${i <= rating ? "active" : ""}" data-rate="${i}" data-id="${escapeHtml(recipeId)}" aria-label="Rating ${i}">★</button>`;
  }
  return html;
}

function buildCard(recipe) {
  const favs = getFavorites();
  const saved = favs.includes(recipe.id);
  return `
    <article class="card">
      <img src="${escapeHtml(recipe.image)}" alt="${escapeHtml(recipe.name)}" />
      <div class="card-content">
        <h3>${escapeHtml(recipe.name)}</h3>
        <div class="meta">${escapeHtml(recipe.category)} • ${escapeHtml(recipe.prepTime)} • ${escapeHtml(recipe.difficulty)}</div>
        <p>${escapeHtml(recipe.description)}</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a class="btn" href="recipe.html?id=${encodeURIComponent(recipe.id)}">Vezi reteta</a>
          <button class="fav-btn ${saved ? "saved" : ""}" data-fav="${escapeHtml(recipe.id)}" type="button">
            ${saved ? "In favorite" : "Adauga la favorite"}
          </button>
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
    .map(
      (cat) =>
        `<button class="chip ${state.category === cat ? "active" : ""}" data-category="${escapeHtml(cat)}" type="button">${escapeHtml(cat)}</button>`
    )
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
  window.location.href = `recipe.html?id=${recipes[randomIndex].id}`;
}

function portionIngredients(ingredients, target, base) {
  const factor = target / base;
  return ingredients.map((item) => {
    const value = Number((item.qty * factor).toFixed(2));
    return `<li>${value} ${escapeHtml(item.unit)} ${escapeHtml(item.name)}</li>`;
  });
}

function renderRecipeDetails() {
  const host = document.getElementById("recipe-view");
  if (!host) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") || recipes[0].id;
  const recipe = recipes.find((r) => r.id === id) || recipes[0];
  const favSaved = getFavorites().includes(recipe.id);
  const requestedServings = Number(params.get("servings"));
  const selectedServings = ALLOWED_SERVINGS.includes(requestedServings)
    ? requestedServings
    : recipe.servingsBase;

  const ingredientsHTML = portionIngredients(
    recipe.ingredients,
    selectedServings,
    recipe.servingsBase
  ).join("");

  host.innerHTML = `
    <article class="recipe-layout">
      <section class="panel">
        <img class="hero-img" src="${escapeHtml(recipe.image)}" alt="${escapeHtml(recipe.name)}" />
        <h2>${escapeHtml(recipe.name)}</h2>
        <p>${escapeHtml(recipe.description)}</p>
        <p><strong>Timp:</strong> ${escapeHtml(recipe.prepTime)} | <strong>Dificultate:</strong> ${escapeHtml(recipe.difficulty)} | <strong>Calorii:</strong> ${escapeHtml(recipe.calories)}</p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="fav-btn ${favSaved ? "saved" : ""}" data-fav="${escapeHtml(recipe.id)}" type="button">
            ${favSaved ? "In favorite" : "Adauga la favorite"}
          </button>
          <a class="btn" href="recipes.html">Inapoi la retete</a>
        </div>
      </section>
      <section class="panel">
        <h3>Ingrediente</h3>
        <p>Calculator de portii:</p>
        <div style="display:flex; gap:8px; margin-bottom:10px;">
          <a class="chip ${selectedServings === 2 ? "active" : ""}" href="recipe.html?id=${encodeURIComponent(recipe.id)}&servings=2">2 persoane</a>
          <a class="chip ${selectedServings === 4 ? "active" : ""}" href="recipe.html?id=${encodeURIComponent(recipe.id)}&servings=4">4 persoane</a>
        </div>
        <ul class="info-list">${ingredientsHTML}</ul>
        <h3>Pasi de executie</h3>
        <ol class="steps">${recipe.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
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
