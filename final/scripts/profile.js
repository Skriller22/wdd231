import { fetchRecipes } from "./recipe-data.js";
import { getFavorites, toggleFavorite } from "./favorites.js";
import { escapeHtml, recipeCard, viewRecipeLink } from "./html.js";

const heading = document.querySelector("#favorites-heading");
const statusText = document.querySelector("#favorites-status");
const list = document.querySelector("#favorites-list");

let recipes = [];

function favoriteCard(recipe) {
    return recipeCard(recipe, `
        ${viewRecipeLink(recipe)}
        <button type="button" class="favorite-button" data-remove="${escapeHtml(recipe.id)}">Remove<span class="visually-hidden"> ${escapeHtml(recipe.name)}</span></button>`);
}

function showFavorites() {
    const ids = getFavorites();
    const saved = recipes.filter((recipe) => ids.includes(recipe.id));
    list.innerHTML = saved.map(favoriteCard).join("");
    statusText.textContent = saved.length
        ? `${saved.length} saved ${saved.length === 1 ? "recipe" : "recipes"}`
        : "You have not saved any recipes yet.";
}

list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    toggleFavorite(button.dataset.remove);
    showFavorites();
    // The pressed button is gone, so return keyboard focus to the section
    heading.focus({ preventScroll: true });
});

async function init() {
    try {
        recipes = await fetchRecipes();
        showFavorites();
    } catch (error) {
        console.error(error);
        statusText.textContent = "Sorry, your favorites could not be loaded. Please try again later.";
    }
}

init();
