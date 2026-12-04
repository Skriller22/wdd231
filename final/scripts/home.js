import { fetchRecipes } from "./recipe-data.js";
import { escapeHtml, previewCount, recipeCard, recipeLink, viewRecipeLink } from "./html.js";

// Enough picks to fill a row on the widest screen
const FEATURED_LIMIT = 10;
let featured = [];
let featuredShown = 0;
const monthlyBox = document.querySelector("#featured-recipe");
const featuredList = document.querySelector("#featured-list");

// Mobile highlight card: each button swaps which panel is shown.
const tabs = document.querySelectorAll(".spotlight-tabs button");
const panels = document.querySelectorAll(".spotlight-panel");

tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        const target = tab.getAttribute("aria-controls");
        tabs.forEach((other) => other.setAttribute("aria-pressed", other === tab));
        panels.forEach((panel) => panel.classList.toggle("active", panel.id === target));
    });
});

// The same month always gives the same number, so picks change monthly
function monthNumber() {
    const today = new Date();
    return today.getFullYear() * 12 + today.getMonth();
}

function showMonthlyRecipe(recipe) {
    monthlyBox.innerHTML = `<div class="recipe-card monthly">
        <img src="${escapeHtml(recipe.image)}/small" alt="${escapeHtml(recipe.name)}" width="250" height="250" loading="lazy">
        <h3><a href="${recipeLink(recipe)}">${escapeHtml(recipe.name)}</a></h3>
        <p>${escapeHtml(recipe.category)} &middot; ${escapeHtml(recipe.cuisine)} &middot; ${recipe.ingredients.length} ingredients</p>
    </div>`;
}

// A few simple recipes, each from a different category
function pickSimpleRecipes(recipes, exclude) {
    const simple = recipes.filter((recipe) => recipe !== exclude
        && recipe.ingredients.length >= 4 && recipe.ingredients.length <= 8);
    const start = (monthNumber() * 53) % simple.length;
    const rotated = [...simple.slice(start), ...simple.slice(0, start)];
    const byCategory = new Map();
    rotated.forEach((recipe) => {
        if (!byCategory.has(recipe.category)) byCategory.set(recipe.category, recipe);
    });
    return [...byCategory.values()].slice(0, FEATURED_LIMIT);
}

function showFeaturedRecipes() {
    featuredShown = previewCount(featuredList);
    featuredList.innerHTML = featured.slice(0, featuredShown)
        .map((recipe) => recipeCard(recipe, viewRecipeLink(recipe))).join("");
}

window.addEventListener("resize", () => {
    if (featured.length && previewCount(featuredList) !== featuredShown) {
        showFeaturedRecipes();
    }
});

async function showHomeRecipes() {
    try {
        const recipes = await fetchRecipes();
        const monthly = recipes[(monthNumber() * 37) % recipes.length];
        showMonthlyRecipe(monthly);
        featured = pickSimpleRecipes(recipes, monthly);
        showFeaturedRecipes();
    } catch (error) {
        console.error(error);
        monthlyBox.innerHTML = "<p>Sorry, the recipes could not be loaded.</p>";
    }
}

showHomeRecipes();
