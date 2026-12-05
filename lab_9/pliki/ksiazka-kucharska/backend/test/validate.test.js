const test = require('node:test');
const assert = require('node:assert');
const { normalizeIngredient, parseIngredients, validateRecipe } = require('../validate');

test('normalizeIngredient usuwa spacje i zmienia na małe litery', () => {
  assert.strictEqual(normalizeIngredient('  Mąka   Pszenna '), 'mąka pszenna');
});

test('parseIngredients przyjmuje tekst rozdzielony przecinkami i usuwa duplikaty', () => {
  assert.deepStrictEqual(parseIngredients('jajka, mleko, Jajka,  ,mąka'), ['jajka', 'mleko', 'mąka']);
});

test('parseIngredients przyjmuje tablicę', () => {
  assert.deepStrictEqual(parseIngredients(['Ryż', 'kurczak']), ['ryż', 'kurczak']);
});

test('validateRecipe zgłasza brakujące pola', () => {
  const { errors } = validateRecipe({ title: ' ', ingredients: [], instructions: '' });
  assert.strictEqual(errors.length, 3);
});

test('validateRecipe akceptuje poprawny przepis', () => {
  const { errors, recipe } = validateRecipe({ title: 'Omlet', ingredients: 'jajka, sól', instructions: 'Usmażyć.' });
  assert.deepStrictEqual(errors, []);
  assert.deepStrictEqual(recipe.ingredients, ['jajka', 'sól']);
});
