const BASE = 'https://www.themealdb.com/api/json/v1/1';

// Both endpoints use the public educational key supplied in the assignment.
async function request(path, signal) {
  const response = await fetch(`${BASE}/${path}`, { signal });
  if (!response.ok) throw new Error(`Request failed (${response.status}).`);
  const data = await response.json();
  if (!data || !Object.prototype.hasOwnProperty.call(data, 'meals') ||
      (data.meals !== null && !Array.isArray(data.meals))) {
    throw new Error('Unexpected response from the recipe service.');
  }
  return data.meals || [];
}

async function searchMeals(query, signal) {
  const term = query.trim();
  if (!term) return [];
  return request(`search.php?s=${encodeURIComponent(term)}`, signal);
}

async function getMeal(id, signal) {
  const meals = await request(`lookup.php?i=${encodeURIComponent(id)}`, signal);
  if (!meals[0]) throw new Error('This recipe could not be found.');
  return meals[0];
}

function getIngredients(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = String(meal[`strIngredient${i}`] || '').trim();
    const measure = String(meal[`strMeasure${i}`] || '').trim();
    if (name) ingredients.push({ name, measure });
  }
  return ingredients;
}

function getInstructions(meal) {
  return String(meal.strInstructions || '').split(/\r?\n/)
    .map(line => line.trim()).filter(Boolean);
}

module.exports = { searchMeals, getMeal, getIngredients, getInstructions };
