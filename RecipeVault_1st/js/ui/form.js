import { els, showSection, showStatus } from "./dom.js";
import { state } from "../state.js";
import { unitMapToDisplay, unitDisplayList, unitMapToJson } from "../units.js";
import { validateRecipeFormData } from "../validation.js";
import { applyRecipeSave } from "../recipeService.js";
import { commitRecipes } from "../store.js";

let editingId = null;
let ingredientCounter = 0;
let onFinished = () => {};
export const initForm = ({ onFinished: f }) => { onFinished = f; };

// addIngredientRow, removeIngredient, addIngredient, populateIngredientRows:
// move as-is. One change: use textContent, not innerHTML, for the × button.
//   removalButton.textContent = "\u00D7";

export function openRecipeForm(recipeId = null) {
  // Move as-is, replacing recipes -> state.recipes, CURRENT_AUTHOR -> state.currentAuthor,
  // editingRecipeId -> editingId, and the element variables with els.*.
}

export function getRecipeFormData() {
  const rows = els.ingredients.querySelectorAll(".ingredient-row");
  return {
    title: els.title.value.trim(),
    servings: Number(els.servings.value),
    visibility: els.visibility.value,
    ingredients: Array.from(rows).map((row) => ({
      count: Number(row.querySelector(".ingredientAmount").value.trim()),
      unit: unitMapToJson.get(row.querySelector(".ingredientUnit").value.trim()) ?? null,
      name: row.querySelector(".ingredientName").value.trim(),
    })),
    instructions: els.instructions.value.trim(),
  };
}

const fieldFor = { title: els.title, servings: els.servings,
                   ingredients: els.ingredients, instructions: els.instructions };

function showFormErrors(errors) {
  errors.forEach((e) => fieldFor[e.field].setAttribute("aria-invalid", "true"));
  els.formError.textContent = errors.map((e) => e.message).join(" ");
  const first = fieldFor[errors[0].field];
  (first.querySelector?.("input") ?? first).focus();
}

export async function submitRecipeForm(event) {
  event.preventDefault();
  const formData = getRecipeFormData();

  Object.values(fieldFor).forEach((f) => f.removeAttribute("aria-invalid"));
  els.formError.textContent = "";

  const errors = validateRecipeFormData(formData);
  if (errors.length) return showFormErrors(errors);

  els.saveButton.disabled = true;               // prevents double submits during the await
  try {
    const updated = await applyRecipeSave(formData, editingId);
    commitRecipes(updated);                      // throws if storage fails
  } catch (error) {
    els.formError.textContent = "Your recipe could not be saved: " + error.message +
      " Your entries are still here.";
    els.formError.focus();
    return;
  } finally {
    els.saveButton.disabled = false;
  }

  const wasEditing = editingId !== null;
  editingId = null;
  onFinished(wasEditing ? "Your recipe changes were saved."
                        : "Your recipe was added to your collection.");
}

export function cancelRecipeForm() {
  editingId = null;
  onFinished("Changes canceled. Nothing was saved.");
}