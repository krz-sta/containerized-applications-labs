// Walidacja i normalizacja danych przepisu (bez zależności od bazy - łatwe do testowania)

function normalizeIngredient(value) {
  return String(value).trim().toLowerCase().replace(/\s+/g, ' ');
}

function parseIngredients(input) {
  const list = Array.isArray(input) ? input : String(input || '').split(',');
  const unique = [];
  for (const item of list) {
    const name = normalizeIngredient(item);
    if (name && !unique.includes(name)) unique.push(name);
  }
  return unique;
}

function validateRecipe(body) {
  const errors = [];
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const instructions = typeof body?.instructions === 'string' ? body.instructions.trim() : '';
  const ingredients = parseIngredients(body?.ingredients);
  if (!title) errors.push('pole "title" jest wymagane');
  if (title.length > 200) errors.push('pole "title" może mieć maksymalnie 200 znaków');
  if (ingredients.length === 0) errors.push('podaj co najmniej jeden składnik');
  if (!instructions) errors.push('pole "instructions" jest wymagane');
  return { errors, recipe: { title, ingredients, instructions } };
}

module.exports = { normalizeIngredient, parseIngredients, validateRecipe };
