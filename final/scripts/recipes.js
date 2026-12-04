import { fetchRecipes, fetchRecipeDetails } from "./recipe-data.js";
import { getFavorites, isFavorite, toggleFavorite } from "./favorites.js";
import { escapeHtml, rowCount, recipeCard } from "./html.js";

const filters = document.querySelector("#recipe-filters");
const searchInput = document.querySelector("#recipe-search");
const categorySelect = document.querySelector("#recipe-category");
const sortSelect = document.querySelector("#recipe-sort");
const favoritesOnly = document.querySelector("#favorites-only");
const statusText = document.querySelector("#recipe-status");
const results = document.querySelector("#recipe-results");
const dialog = document.querySelector("#recipe-dialog");
const dialogContent = document.querySelector("#dialog-content");


let previewSize = 4;
let recipes = [];

const byName = (a, b) => a.name.localeCompare(b.name);

// One compare function per "Sort by" option; ties fall back to the name.
const sorters = {
    fewest: (a, b) => a.ingredients.length - b.ingredients.length || byName(a, b),
    most: (a, b) => b.ingredients.length - a.ingredients.length || byName(a, b),
    name: byName,
    category: (a, b) => a.category.localeCompare(b.category) || byName(a, b),
    cuisine: (a, b) => a.cuisine.localeCompare(b.cuisine) || byName(a, b)
};

function favoriteButton(recipe) {
    const saved = isFavorite(recipe.id);
    return `<button type="button" class="favorite-button" data-favorite="${escapeHtml(recipe.id)}" aria-pressed="${saved}">
        ${saved ? "&#9829; Saved" : "&#9825; Save"}<span class="visually-hidden"> ${escapeHtml(recipe.name)}</span>
    </button>`;
}

function browseCard(recipe) {
    return recipeCard(recipe, `
        <button type="button" class="button" data-details="${escapeHtml(recipe.id)}">View recipe<span class="visually-hidden"> for ${escapeHtml(recipe.name)}</span></button>
        ${favoriteButton(recipe)}`);
}

function matchesFilters(recipe, favorites) {
    const term = searchInput.value.trim().toLowerCase();
    const matchesTerm = [recipe.name, ...recipe.ingredients]
        .some((text) => text.toLowerCase().includes(term));
    const matchesCategory = !categorySelect.value || recipe.category === categorySelect.value;
    const matchesFavorite = !favoritesOnly.checked || favorites.includes(recipe.id);
    return matchesTerm && matchesCategory && matchesFavorite;
}

function getCategories(list) {
    return [...new Set(list.map((recipe) => recipe.category))].sort();
}

// The overview: a few cards from each category, with a way to open the rest
function categorySection(category, list) {
    const inCategory = list.filter((recipe) => recipe.category === category);
    const seeAll = inCategory.length > previewSize
        ? `<button type="button" class="button" data-category="${escapeHtml(category)}">See all ${inCategory.length}<span class="visually-hidden"> ${escapeHtml(category)} recipes</span></button>`
        : "";

    return `<section class="category-section">
        <div class="category-header">
            <h2>${escapeHtml(category)}</h2>
            ${seeAll}
        </div>
        <div class="recipe-grid recipe-row">${inCategory.slice(0, previewSize).map(browseCard).join("")}</div>
    </section>`;
}

// A full list: one chosen category, search results, or favorites
function recipeList(title, list) {
    return `<section>
        <div class="category-header">
            <h2 id="list-title" tabindex="-1">${escapeHtml(title)}</h2>
            <button type="button" class="button" data-category="">All categories</button>
        </div>
        <div class="recipe-grid">${list.map(browseCard).join("")}</div>
    </section>`;
}

function renderRecipes() {
    const favorites = getFavorites();
    const matches = recipes.filter((recipe) => matchesFilters(recipe, favorites));
    // filter() made a copy, so sorting leaves the default order intact
    if (sorters[sortSelect.value]) {
        matches.sort(sorters[sortSelect.value]);
    }

    const category = categorySelect.value;
    const searching = searchInput.value.trim() !== "";

    if (!category && !searching && !favoritesOnly.checked) {
        previewSize = rowCount(results);
        const categories = getCategories(matches);
        results.innerHTML = categories.map((name) => categorySection(name, matches)).join("");
        statusText.textContent = `${matches.length} recipes in ${categories.length} categories`;
        return;
    }

    let title = category ? `${category} Recipes` : "Search Results";
    if (favoritesOnly.checked && !searching) {
        title = category ? `Favorite ${category} Recipes` : "Favorite Recipes";
    }
    results.innerHTML = recipeList(title, matches);
    statusText.textContent = matches.length
        ? `${matches.length} ${matches.length === 1 ? "recipe" : "recipes"}`
        : "No recipes match your filters.";
}

function fillCategories() {
    getCategories(recipes).forEach((category) => categorySelect.add(new Option(category, category)));
}

// The chosen category lives in the address, so the Back button works
function saveCategoryToUrl() {
    const url = new URL(window.location.href);
    if (categorySelect.value) {
        url.searchParams.set("category", categorySelect.value);
    } else {
        url.searchParams.delete("category");
    }
    if (url.href !== window.location.href) {
        window.history.pushState(null, "", url);
    }
}

function readCategoryFromUrl() {
    const wanted = new URLSearchParams(window.location.search).get("category") ?? "";
    const known = [...categorySelect.options].some((option) => option.value === wanted);
    categorySelect.value = known ? wanted : "";
}

// An empty category means "back to the overview", so clear the other filters too
function openCategory(category) {
    if (!category) {
        searchInput.value = "";
        favoritesOnly.checked = false;
    }
    categorySelect.value = category;
    saveCategoryToUrl();
    renderRecipes();
    filters.scrollIntoView();
    (results.querySelector("#list-title") ?? categorySelect).focus({ preventScroll: true });
}

function recipeInstructions(details) {
    const sourceLink = /^https?:\/\//.test(details.source ?? "")
        ? `<p><a href="${escapeHtml(details.source)}" target="_blank" rel="noopener noreferrer">Original recipe</a></p>`
        : "";

    return `<h3>Ingredients</h3>
        <ul>
            ${details.ingredients.map((ingredient) => `<li>${escapeHtml(ingredient.measure)} ${escapeHtml(ingredient.name)}</li>`).join("")}
        </ul>
        <h3>Instructions</h3>
        <ol>
            ${details.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
        </ol>
        ${sourceLink}`;
}

// Open right away with what the index knows, then fill in the full recipe
async function showDetails(recipe) {
    dialogContent.innerHTML = `
        <h2 id="dialog-title">${escapeHtml(recipe.name)}</h2>
        <p>${escapeHtml(recipe.category)} &middot; ${escapeHtml(recipe.cuisine)}</p>
        <img src="${escapeHtml(recipe.image)}/medium" alt="${escapeHtml(recipe.name)}" width="350" height="350">
        ${favoriteButton(recipe)}
        <div aria-live="polite"><p>Loading the recipe...</p></div>`;
    // Held here so a late reply cannot overwrite a recipe opened afterwards
    const target = dialogContent.querySelector("[aria-live]");
    dialog.showModal();
    dialog.scrollTop = 0;

    try {
        target.innerHTML = recipeInstructions(await fetchRecipeDetails(recipe.id));
    } catch (error) {
        console.error(error);
        target.innerHTML = "<p>Sorry, this recipe could not be loaded. Close it and try again.</p>";
    }
}

// One listener handles the buttons on every card and in the dialog.
function handleClick(event) {
    const button = event.target.closest("button");
    if (!button) return;

    const { details, favorite, category } = button.dataset;

    if (category !== undefined) {
        openCategory(category);
    } else if (details) {
        showDetails(recipes.find((recipe) => recipe.id === details));
    } else if (favorite) {
        const recipe = recipes.find((item) => item.id === favorite);
        toggleFavorite(favorite);
        // Swap only the affected buttons, so scrolled category rows stay put
        document.querySelectorAll(`[data-favorite="${favorite}"]`).forEach((oldButton) => {
            const hadFocus = oldButton === button;
            const holder = oldButton.parentElement;
            oldButton.outerHTML = favoriteButton(recipe);
            if (hadFocus) holder.querySelector("[data-favorite]").focus();
        });
        // The favorites list itself changes when something is unsaved
        if (favoritesOnly.checked) {
            renderRecipes();
            if (!dialog.open) favoritesOnly.focus();
        }
    }
}

// Links from the home page name a recipe to open straight away
function openRecipeFromUrl() {
    const url = new URL(window.location.href);
    const recipe = recipes.find((item) => item.id === url.searchParams.get("recipe"));
    if (!recipe) return;
    // Tidy the address, so reloading does not reopen the dialog
    url.searchParams.delete("recipe");
    window.history.replaceState(null, "", url);
    showDetails(recipe);
}

async function init() {
    try {
        recipes = await fetchRecipes();
        fillCategories();
        readCategoryFromUrl();
        renderRecipes();
        openRecipeFromUrl();
    } catch (error) {
        console.error(error);
        statusText.textContent = "Sorry, the recipes could not be loaded. Please try again later.";
    }
}

results.addEventListener("click", handleClick);
dialog.addEventListener("click", handleClick);
filters.addEventListener("input", renderRecipes);
// Redraw the overview only when a different number of cards would fit
window.addEventListener("resize", () => {
    if (results.querySelector(".category-section") && rowCount(results) !== previewSize) {
        renderRecipes();
    }
});
categorySelect.addEventListener("change", saveCategoryToUrl);
window.addEventListener("popstate", () => {
    readCategoryFromUrl();
    renderRecipes();
});
filters.addEventListener("submit", (event) => event.preventDefault());
document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
// A click on the dimmed backdrop lands on the dialog element itself
dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
});

init();
