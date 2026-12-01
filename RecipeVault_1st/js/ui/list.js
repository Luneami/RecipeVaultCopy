import { els, showSection, showStatus, createTextElement } from "./dom.js";
import { state } from "../state.js";
import { filterRecipes, sortRecipes, parseIngredientSearch } from "../search.js";

const view = { onlyMine: false, query: "", ingredientTerms: [] };
let handlers = { onView() {}, onEdit() {} };

export const initList = (h) => { handlers = h; };
export const isShowingMine = () => view.onlyMine;

export function displayRecipes(query = "", ingredientTerms = []) {
  view.query = query;
  view.ingredientTerms = [...ingredientTerms];

  if (!Array.isArray(state.recipes)) {
    els.recipeCount.textContent = "Loading recipes…";
    return;
  }
  els.recipeCards.replaceChildren();

  const matches = sortRecipes(
    filterRecipes(state.recipes, {
      currentAuthor: state.currentAuthor,
      onlyMine: view.onlyMine,
      visibility: els.visibilityFilter.value,
      servings: els.servingsFilter.value,
      query, ingredientTerms,
    }),
    els.sort.value
  );

  // Heading + count: move your existing logic here unchanged.
  // Empty state + cards: same, but createRecipeCard(recipe) below.
  matches.forEach((r) => els.recipeCards.appendChild(createRecipeCard(r)));
}

function createRecipeCard(recipe) {
  // Move your existing function here, replacing:
  //   openRecipeDetails(recipe.id)  ->  handlers.onView(recipe.id)
  //   openRecipeForm(recipe.id)     ->  handlers.onEdit(recipe.id)
  //   CURRENT_AUTHOR               ->  state.currentAuthor
}

export function openRecipeList(onlyMine = false) {
  view.onlyMine = onlyMine;
  resetAdvancedSearch();
  els.searchInput.value = "";
  els.searchError.textContent = "";
  els.searchInput.removeAttribute("aria-invalid");
  showStatus("");
  showSection(els.listSection, onlyMine ? "My Recipes" : "Search Recipes");
  displayRecipes();
}

export function resetAdvancedSearch() { /* move as-is */ }
export function searchRecipes(event) { /* move as-is */ }
export function searchByIngredients(event) { /* move as-is; uses parseIngredientSearch */ }
export function resetRecipeFilters() { /* move as-is */ }
export function refreshRecipeFilters() {
  if (!Array.isArray(state.recipes)) return;
  displayRecipes(view.query, view.ingredientTerms);
  showStatus(els.recipeCount.textContent);
}