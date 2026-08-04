const FAVORITES_KEY = "pasta_paradise_favorites";
const RATINGS_KEY = "pasta_paradise_ratings";

const state = {
  category: "Toate",
  query: ""
};

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
  } catch (error) {
    console.warn("Nu am putut citi favoritele din localStorage:", error);
    return [];
  }
}

function saveFavorites(ids) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    return true;
  } catch (error) {
    console.error("Nu am putut salva favoritele in localStorage:", error);
    return false;
  }
}

function toggleFavorite(recipeId) {
  const favorites = getFavorites();
  const updated = favorites.includes(recipeId)
    ? favorites.filter((id) => id !== recipeId)
    : [...favorites, recipeId];
  return saveFavorites(updated);
}

function getRatings() {
  try {
    return JSON.parse(localStorage.getItem(RATINGS_KEY)) || {};
  } catch (error) {
    console.warn("Nu am putut citi rating-urile din localStorage:", error);
    return {};
  }
}

function saveRating(recipeId, value) {
  const ratings = getRatings();
  ratings[recipeId] = value;
  try {
    localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
    return true;
  } catch (error) {
    console.error("Nu am putut salva rating-ul in localStorage:", error);
    return false;
  }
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
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a class="btn" href="recipe.html?id=${recipe.id}">Vezi reteta</a>
          <button class="fav-btn ${saved ? "saved" : ""}" data-fav="${recipe.id}" type="button">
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
        `<button class="chip ${state.category === cat ? "active" : ""}" data-category="${cat}" type="button">${cat}</button>`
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
      renderRecipeDetails();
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
    return `<li>${value} ${item.unit} ${item.name}</li>`;
  });
}

function renderRecipeDetails() {
  const host = document.getElementById("recipe-view");
  if (!host) return;

  if (typeof recipes === "undefined" || !Array.isArray(recipes) || recipes.length === 0) {
    console.error("Datele retetelor nu sunt disponibile.");
    host.innerHTML =
      '<article class="panel"><h2>Eroare la incarcare</h2><p>Nu am putut incarca retetele. Reincarca pagina si incearca din nou.</p></article>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");
  const recipe = requestedId
    ? recipes.find((r) => r.id === requestedId)
    : recipes[0];

  if (!recipe) {
    console.warn(`Reteta ceruta nu a fost gasita: ${requestedId}`);
    host.innerHTML =
      '<article class="panel"><h2>Reteta negasita</h2><p>Reteta ceruta nu exista. <a href="recipes.html">Inapoi la retete</a></p></article>';
    return;
  }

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
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="fav-btn ${favSaved ? "saved" : ""}" data-fav="${recipe.id}" type="button">
            ${favSaved ? "In favorite" : "Adauga la favorite"}
          </button>
          <a class="btn" href="recipes.html">Inapoi la retete</a>
        </div>
      </section>
      <section class="panel">
        <h3>Ingrediente</h3>
        <p>Calculator de portii:</p>
        <div style="display:flex; gap:8px; margin-bottom:10px;">
          <a class="chip ${selectedServings === 2 ? "active" : ""}" href="recipe.html?id=${recipe.id}&servings=2">2 persoane</a>
          <a class="chip ${selectedServings === 4 ? "active" : ""}" href="recipe.html?id=${recipe.id}&servings=4">4 persoane</a>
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
