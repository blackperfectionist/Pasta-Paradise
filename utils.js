function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function recipeUrl(recipeId, servings) {
  const query = servings ? `?id=${recipeId}&servings=${servings}` : `?id=${recipeId}`;
  return `recipe.html${query}`;
}

function chipMarkup(label, { active = false, tag = "button", href = "" } = {}) {
  const className = `chip ${active ? "active" : ""}`;
  return tag === "a"
    ? `<a class="${className}" href="${href}">${label}</a>`
    : `<button class="${className}" data-category="${label}" type="button">${label}</button>`;
}

function favoriteButtonMarkup(recipeId, saved) {
  return `
    <button class="fav-btn ${saved ? "saved" : ""}" data-fav="${recipeId}" type="button">
      ${saved ? "In favorite" : "Adauga la favorite"}
    </button>
  `;
}
