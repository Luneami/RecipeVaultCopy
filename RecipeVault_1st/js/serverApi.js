import { validateRecipeSubmission } from "./recipeValidation.js";

export class AuthExpiredError extends Error {}

// The UI registers this so the API layer never touches the DOM.
let authExpiredHandler = () => {};
export function setAuthExpiredHandler(fn) { authExpiredHandler = fn; }
export function reportAuthExpired() { authExpiredHandler(); }

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (response.status === 403) {
    reportAuthExpired();
    throw new AuthExpiredError(url);
  }
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`${url} returned ${response.status}: ${body}`);
  }
  return response.json();
}

async function postJson(url, data) {
  return fetchJson(url, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(data),
  });
}

export async function getAuthData() {
  return fetchJson("api/get-authdata/");
}

export async function getAvailableRecipes() {
  return fetchJson("api/get-available-recipes/");
}

export async function getRecipe(id, revision = null) {
  if (!Number.isInteger(id)) throw new TypeError(`getRecipe: bad id ${id}`);
  let url = `api/get-recipe/?id=${id}`;
  if (revision !== null) url += `&revid=${revision}`;
  return fetchJson(url);
}

export async function getRecipeRevisions(id) {
  const r = await fetchJson(`api/get-recipe-revisions/?id=${id}`);
  return { pub: r.publicRevisions, priv: r.privateRevisions };
}

export async function createRecipe(data) {
  if (!validateRecipeSubmission(data)) throw new Error("Recipe failed validation.");
  return postJson("api/create-new-recipe/", data);
}

export async function updateRecipe(data) {
  if (!validateRecipeSubmission(data, { hasId: true })) throw new Error("Recipe failed validation.");
  return postJson("api/update-recipe/", data);
}
