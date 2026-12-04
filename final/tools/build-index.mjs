// Rebuilds data/recipes.json from TheMealDB. The website never runs this file.
// Run it from the final folder with:  node tools/build-index.mjs
import { mkdir, writeFile } from "node:fs/promises";

const API_URL = "https://www.themealdb.com/api/json/v1/1/search.php";
const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const OUTPUT = new URL("../data/recipes.json", import.meta.url);

// Keep only what the cards, search, and sorting need
function toIndexEntry(meal) {
    return {
        id: meal.idMeal,
        name: meal.strMeal.trim(),
        category: meal.strCategory || "Uncategorized",
        cuisine: meal.strArea || meal.strCountry || "Unknown",
        image: meal.strMealThumb,
        ingredients: Array.from({ length: 20 }, (_, index) => (meal[`strIngredient${index + 1}`] ?? "").trim())
            .filter((name) => name)
    };
}

async function fetchLetter(letter) {
    const response = await fetch(`${API_URL}?f=${letter}`);
    if (!response.ok) {
        throw new Error(`Request for "${letter}" failed: ${response.status}`);
    }
    const data = await response.json();
    return data.meals ?? [];
}

try {
    const meals = [];
    // One letter at a time, to go easy on the free API
    for (const letter of LETTERS) {
        meals.push(...await fetchLetter(letter));
    }

    const recipes = meals.map(toIndexEntry);
    const lines = recipes.map((recipe) => JSON.stringify(recipe)).join(",\n");
    await mkdir(new URL("./", OUTPUT), { recursive: true });
    await writeFile(OUTPUT, `[\n${lines}\n]\n`);
    console.log(`Saved ${recipes.length} recipes to data/recipes.json`);
} catch (error) {
    // Nothing is written on failure, so the previous index stays intact
    console.error("The index was not rebuilt:", error);
    process.exitCode = 1;
}
