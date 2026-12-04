// Favorite recipe ids, saved in the browser so they survive a reload.
const STORAGE_KEY = "frugalFeastFavorites";

export function getFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

export function isFavorite(id) {
    return getFavorites().includes(id);
}

export function toggleFavorite(id) {
    const favorites = getFavorites();
    const updated = favorites.includes(id)
        ? favorites.filter((favorite) => favorite !== id)
        : [...favorites, id];

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
        console.error("Could not save favorites:", error);
    }
}
