import { IS_ONLINE_MODE } from "./config.js";
import { state } from "./state.js";
import { loadLocal, saveLocal, hasLocalData } from "./storage.js";
import { loadFromServer, syncRecipes } from "./sync.js";
import { makeSampleRecipes } from "./sampleData.js";

export async function loadRecipes() {
  const local = loadLocal(); // throws if corrupt; the caller handles that
  if (local === null) {
    return IS_ONLINE_MODE ? loadFromServer() : makeSampleRecipes(state.currentAuthor);
  }
  if (!IS_ONLINE_MODE) return local;
  const { recipes, changed } = await syncRecipes(local);
  if (changed) saveLocal(recipes);
  return recipes;
}

/** Saves, then updates state. Throws if storage fails. */
export function commitRecipes(recipes) {
  saveLocal(recipes);
  state.recipes = recipes;
}

export function persistIfSaved() {
  if (hasLocalData()) saveLocal(state.recipes);
}