import { els, showSection, showStatus, createTextElement } from "./dom.js";
import { state } from "../state.js";
import { IS_ONLINE_MODE } from "../config.js";
import { getIngredientString } from "../recipes.js";
import { backfillHistory } from "../sync.js";
import { persistIfSaved } from "../store.js";

let selectedRecipeId = null;

export function openRecipeDetails(recipeId) {
  // Move as-is. Replace recipes -> state.recipes, CURRENT_AUTHOR -> state.currentAuthor.
  // Set selectedRecipeId = recipeId (and drop originalServings, it's unused).
}

export function setServing(button) { /* move as-is, using state.recipes */ }

async function displayRevisionHistory(recipe) {
  els.history.replaceChildren();
  els.historySection.hidden = true;

  if (IS_ONLINE_MODE) {                         // offline, there's nothing to backfill from
    try {
      if (await backfillHistory(recipe)) persistIfSaved();
    } catch (error) {
      showStatus("Older revisions could not be loaded.");
    }
  }
  if (selectedRecipeId !== recipe.id) return;   // user navigated away while we waited

  const publicRevisions = [...recipe.history.values()].filter((r) => r.visibility !== "private");
  els.historySection.hidden = publicRevisions.length === 0;   // Map has .size, not .length

  publicRevisions.forEach((revision) => {
    // Move your existing <details> building code here unchanged.
  });
}

export const getSelectedRecipeId = () => selectedRecipeId;