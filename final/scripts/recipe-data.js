// Recipe data comes from two places: a local index of every recipe for browsing,
// and TheMealDB for the full text of whichever recipe is opened.
const INDEX_URL = "data/recipes.json";
const LOOKUP_URL = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Recipe request failed: ${response.status}`);
    }
    return response.json();
}

export function fetchRecipes() {
    return fetchJson(INDEX_URL);
}

// The API lists ingredients as 20 numbered fields; keep only the filled ones.
function getIngredients(meal) {
    return Array.from({ length: 20 }, (_, index) => ({
        name: (meal[`strIngredient${index + 1}`] ?? "").trim(),
        measure: (meal[`strMeasure${index + 1}`] ?? "").trim()
    })).filter((ingredient) => ingredient.name);
}

export async function fetchRecipeDetails(id) {
    const data = await fetchJson(`${LOOKUP_URL}${encodeURIComponent(id)}`);
    const meal = data.meals?.[0];
    if (!meal) {
        throw new Error(`Recipe ${id} was not found`);
    }
    return {
        source: meal.strSource,
        ingredients: getIngredients(meal),
        // Drop blank lines and bare "Step 1" labels, since the list numbers itself
        steps: (meal.strInstructions ?? "")
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line && !/^(step\s*)?\d+[.:)]?$/i.test(line))
    };
}
