/** Copies the fields of a recipe that make up one revision. */
export function snapshotRevision(recipe) {
  return {
    title: recipe.title,
    servings: recipe.servings,
    ingredients: recipe.ingredients,
    instructions: recipe.instructions,
    visibility: recipe.visibility,
    revision: recipe.revision,
  };
}

/** Overwrites a recipe's revision fields with the data from another revision. */
export function applyRevision(recipe, data) {
  recipe.title = data.title;
  recipe.servings = data.servings;
  recipe.visibility = data.visibility;
  recipe.ingredients = data.ingredients;
  recipe.instructions = data.instructions;
  recipe.revision = data.revision;
}