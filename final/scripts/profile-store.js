// The visitor's profile, saved in this browser only
const STORAGE_KEY = "frugalFeastProfile";

export function getProfile() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return saved?.["first-name"] ? saved : null;
    } catch {
        return null;
    }
}

export function saveProfile(profile) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
        console.error("Could not save the profile:", error);
    }
}

export function removeProfile() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error("Could not remove the profile:", error);
    }
}

// Fill each <dd data-field="..."> in a details list with the matching value
export function showDetails(list, getValue) {
    list.querySelectorAll("dd").forEach((item) => {
        const field = item.dataset.field;
        let value = getValue(field)?.trim();

        if (field === "timestamp" && value) {
            const date = new Date(value);
            value = Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
        }
        // textContent keeps submitted text from being treated as HTML
        item.textContent = value || "Not provided";
    });
}
