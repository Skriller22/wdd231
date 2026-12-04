// A link that opens this recipe's pop-up on the Recipes page
export function recipeLink(recipe) {
    return `recipes.html?recipe=${encodeURIComponent(recipe.id)}`;
}

// Recipe text is placed into HTML, so neutralize any markup characters first.
export function escapeHtml(text) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(text).replace(/[&<>"']/g, (character) => entities[character]);
}

// How many cards fit on one line: always two compact cards on phones
export function rowCount(container) {
    if (window.innerWidth < 768) return 2;
    // Matches the grid in the stylesheet: 240px cards with a 16px gap
    return Math.max(1, Math.floor((container.clientWidth + 16) / 256));
}

// How many cards the home page preview shows: four on phones, otherwise
// one full row, or two rows when fewer than four columns fit
export function previewCount(container) {
    if (window.innerWidth < 768) return 4;
    const columns = rowCount(container);
    return columns < 4 ? columns * 2 : columns;
}

// A button-styled link to the recipe, for pages other than Recipes
export function viewRecipeLink(recipe) {
    return `<a class="button" href="${recipeLink(recipe)}">View recipe<span class="visually-hidden"> for ${escapeHtml(recipe.name)}</span></a>`;
}

// The recipe card shared across pages; each page supplies its own buttons
export function recipeCard(recipe, actions) {
    return `<article class="card recipe-card">
        <img src="${escapeHtml(recipe.image)}/small" alt="${escapeHtml(recipe.name)}" width="250" height="250" loading="lazy">
        <h3>${escapeHtml(recipe.name)}</h3>
        <dl>
            <dt>Category</dt><dd>${escapeHtml(recipe.category)}</dd>
            <dt>Cuisine</dt><dd>${escapeHtml(recipe.cuisine)}</dd>
            <dt>Ingredients</dt><dd>${recipe.ingredients.length}</dd>
        </dl>
        <div class="card-actions">${actions}</div>
    </article>`;
}
