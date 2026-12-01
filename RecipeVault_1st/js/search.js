const nameOrder = new Intl.Collator("en", { sensitivity: "base", numeric: true });

export function parseIngredientSearch(value) {
  // Move your existing function body here unchanged.
}

export function filterRecipes(recipes, { currentAuthor, onlyMine, visibility, servings, query, ingredientTerms }) {
  const q = query.toLowerCase();
  return recipes.filter((r) => {
    if (r.visibility !== "public" && r.authorId !== currentAuthor) return false; // canViewRecipe
    if (onlyMine && r.authorId !== currentAuthor) return false;
    if (visibility !== "all" && r.visibility !== visibility) return false;
    if (servings === "1-2" && r.servings > 2) return false;
    if (servings === "3-4" && (r.servings < 3 || r.servings > 4)) return false;
    if (servings === "5-plus" && r.servings < 5) return false;

    const names = r.ingredients.map((i) => i.name.toLowerCase());
    if (ingredientTerms.length) {
      return ingredientTerms.every((t) => names.some((n) => n.includes(t)));
    }
    return !q || r.title.toLowerCase().includes(q) || names.some((n) => n.includes(q));
  });
}

export function sortRecipes(list, mode) {
  const byName = (a, b) => nameOrder.compare(a.title, b.title);
  const sorters = {
    "title-asc": byName,
    "title-desc": (a, b) => byName(b, a),
    "servings-asc": (a, b) => a.servings - b.servings || byName(a, b),
    "servings-desc": (a, b) => b.servings - a.servings || byName(a, b),
  };
  return sorters[mode] ? [...list].sort(sorters[mode]) : list;
}