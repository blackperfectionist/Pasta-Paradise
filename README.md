# Pasta Paradise

Modern website project built in HTML, CSS and JavaScript.

## Project structure

- `index.html` - Home page with hero and Top recipes.
- `recipes.html` - Recipe list, categories, search and random recipe button.
- `recipe.html` - Recipe details, servings calculator, rating and favorites.
- `styles.css` - Full styling.
- `app.js` - Interactive logic.
- `layout.js` - Shared header/footer rendering for every page.
- `utils.js` - Shared helpers (localStorage, URLs, reusable markup).
- `data.js` - Local recipe data source.

## Features

- Interactive servings calculator (2 or 4 people)
- Random recipe button
- Dynamic search and category filters
- Favorites saved in `localStorage`
- Star rating system (1-5) saved in `localStorage`

## Publish on GitHub Pages

1. Create a new repository on GitHub (for example: `pasta-paradise`).
2. Open terminal in this project folder.
3. Run:

```bash
git init
git add .
git commit -m "Initial Pasta Paradise website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/pasta-paradise.git
git push -u origin main
```

4. On GitHub, go to **Settings -> Pages**.
5. Under **Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: **main**
   - Folder: **/ (root)**
6. Save and wait 1-2 minutes.
7. Your site will be live at:

`https://YOUR-USERNAME.github.io/pasta-paradise/`

## Local run

Open `index.html` directly in your browser, or use a local server extension such as Live Server.
