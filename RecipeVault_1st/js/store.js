import { STORAGE_KEY, IS_ONLINE_MODE } from "./config.js";
import { state } from "./state.js";
import { isValidStoredRecipe } from "./validation.js";
import { loadFromServer, syncRecipes } from "./sync.js";
import { makeSampleRecipes } from "./sampleData.js";

/* ---------- Private: serialization ---------- */

// JSON can't represent a Map, so `history` is stored as a plain object.
function jsonRecipeReplacer(_k, v) {
  return v instanceof Map ? Object.fromEntries(v) : v;
}

function jsonRecipeReviver(k, v) {
  if (k === "history" && v && typeof v === "object") {
    return new Map(Object.entries(v).map(([key, val]) => [Number(key), val]));
  }
  return v;
}

/* ---------- Private: local cache ---------- */

/** Returns recipes, null if nothing is saved; throws if saved data is invalid. */
function loadLocal() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return null;
  const parsed = JSON.parse(raw, jsonRecipeReviver);
  if (!Array.isArray(parsed) || !parsed.every(isValidStoredRecipe)) {
    throw new Error("Invalid saved recipe data.");
  }
  return parsed;
}

/** Throws on failure (quota, blocked storage). */
function saveLocal(recipes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes, jsonRecipeReplacer));
}

const hasLocalData = () => localStorage.getItem(STORAGE_KEY) !== null;

/* ---------- Public API ---------- */

/** Deep copy that preserves Maps, so edits can be made without touching live state. */
export function copyData(data) {
  return JSON.parse(JSON.stringify(data, jsonRecipeReplacer), jsonRecipeReviver);
}

/** Loads from the cache, the server, or sample data, depending on mode and availability. */
export async function loadRecipes() {
  let local;
  try {
    local = loadLocal();
  } catch (error) {
    console.error("Cached recipes are invalid, ignoring them.", error);
    local = null;                 // corrupt cache: treat as empty
  }

  if (local === null) {
    return IS_ONLINE_MODE ? loadFromServer() : makeSampleRecipes(state.currentAuthor);
  }
  if (!IS_ONLINE_MODE) return local;

  try {
    const { recipes, changed } = await syncRecipes(local);
    if (changed) {
      try { saveLocal(recipes); } catch (e) { console.error(e); }
    }
    return recipes;
  } catch (error) {
    console.error("Sync failed, using cached recipes.", error);
    return local;
  }
}

/** Updates state, then tries to cache. Returns false if the cache write failed. */
export function commitRecipes(recipes) {
  state.recipes = recipes;
  try {
    saveLocal(recipes);
  } catch (error) {
    console.error(error);
    return false;
  }
  return true;
}

/** Re-caches the current state, but only if a cache already exists. */
export function persistIfSaved() {
  if (hasLocalData()) saveLocal(state.recipes);
}

export function persistIfSaved() {
  if (hasLocalData()) saveLocal(state.recipes);
}
