// Shows the saved profile, or the join form when there is none
import { getProfile, saveProfile, removeProfile, showDetails } from "./profile-store.js";

const heading = document.querySelector("#join");
const profileView = document.querySelector("#profile-view");
const joinPanel = document.querySelector("#join-panel");
const form = document.querySelector("#join-form");
const submitButton = form.querySelector('[type="submit"]');
const cancelButton = document.querySelector("#cancel-edit");

function showProfile(profile) {
    heading.textContent = `Welcome, ${profile["first-name"]}!`;
    showDetails(profileView.querySelector("dl"), (field) => profile[field]);
    profileView.hidden = false;
    joinPanel.hidden = true;
}

// With a profile, the form is for editing it; without one, it is for joining
function showForm(profile) {
    form.reset();
    if (profile) {
        Object.entries(profile).forEach(([name, value]) => {
            if (form.elements[name]) form.elements[name].value = value;
        });
    }
    heading.textContent = profile ? "Edit Your Profile" : "Join Frugal Feast";
    submitButton.textContent = profile ? "Save changes" : "Join the Feast";
    cancelButton.hidden = !profile;
    profileView.hidden = true;
    joinPanel.hidden = false;
}

function render() {
    const profile = getProfile();
    if (profile) {
        showProfile(profile);
    } else {
        showForm(null);
    }
}

form.addEventListener("submit", () => {
    // Record when the form was sent, so the results page can show it
    form.elements.timestamp.value = new Date().toISOString();
    const profile = Object.fromEntries(new FormData(form));
    // Editing keeps the original joining date
    profile.timestamp = getProfile()?.timestamp ?? profile.timestamp;
    saveProfile(profile);
});

document.querySelector("#edit-profile").addEventListener("click", () => {
    showForm(getProfile());
    form.elements["first-name"].focus();
});

document.querySelector("#remove-profile").addEventListener("click", () => {
    if (!window.confirm("Remove your profile from this browser? Your favorite recipes will be kept.")) return;
    removeProfile();
    render();
    form.elements["first-name"].focus();
});

cancelButton.addEventListener("click", () => {
    render();
    document.querySelector("#edit-profile").focus();
});

// Also runs when the Back button restores this page from memory
window.addEventListener("pageshow", render);
render();
