import { showDetails } from "./profile-store.js";

// Show the values the join form placed in the address
const params = new URLSearchParams(window.location.search);

showDetails(document.querySelector("#submission-details"), (field) => params.get(field));
