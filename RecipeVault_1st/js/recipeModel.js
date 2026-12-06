import { unitMapToDisplay } from "./ingredientUnits.js";

export function snapshotRevision(r) {
  return {
    title: r.title,
    servings: r.servings,
    ingredients: r.ingredients,
    instructions: r.instructions,
    visibility: r.visibility,
    revision: r.revision
  };
}

export function applyRevision(recipe, data) {
  recipe.title = data.title;
  recipe.servings = data.servings;
  recipe.visibility = data.visibility;
  recipe.ingredients = data.ingredients;
  recipe.instructions = data.instructions;
  recipe.revision = data.revision;
}

export const byId = (a, b) => a.id - b.id;
