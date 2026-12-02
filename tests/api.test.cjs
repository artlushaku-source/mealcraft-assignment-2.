const { test } = require('node:test');
const assert = require('node:assert/strict');
const { searchMeals, getMeal, getIngredients, getInstructions } = require('../src/api');
const sample = { idMeal: '52772', strMeal: 'Teriyaki Chicken Casserole', strIngredient1: 'Chicken', strMeasure1: '2 breasts', strIngredient2: ' ', strIngredient3: 'Rice', strMeasure3: '1 cup', strInstructions: 'Cook rice.\r\n\r\nCombine ingredients.' };
function mock(t, data, ok = true, status = 200) {
  return t.mock.method(global, 'fetch', async () => ({ ok, status, json: async () => data }));
}
test('search sends encoded search parameter and returns results', async t => {
  const f = mock(t, { meals: [sample] });
  const controller = new AbortController();
  assert.deepEqual(await searchMeals(' chicken & rice ', controller.signal), [sample]);
  assert.match(f.mock.calls[0].arguments[0], /search\.php\?s=chicken%20%26%20rice$/);
  assert.equal(f.mock.calls[0].arguments[1].signal, controller.signal);
});
test('no results are an empty list', async t => {
  mock(t, { meals: null });
  assert.deepEqual(await searchMeals('zzzz'), []);
});
test('blank input makes no request', async t => {
  const f = mock(t, { meals: [sample] });
  assert.deepEqual(await searchMeals('   '), []);
  assert.equal(f.mock.callCount(), 0);
});
test('HTTP failure is not treated as empty results', async t => {
  mock(t, {}, false, 503);
  await assert.rejects(searchMeals('chicken'), /503/);
});
test('network failure propagates to error state', async t => {
  t.mock.method(global, 'fetch', async () => { throw new Error('Network unavailable'); });
  await assert.rejects(searchMeals('chicken'), /Network unavailable/);
});
test('invalid response raises error', async t => {
  mock(t, { meals: 'invalid' });
  await assert.rejects(searchMeals('chicken'), /Unexpected response/);
});
test('detail uses selected meal ID and returns recipe', async t => {
  const f = mock(t, { meals: [sample] });
  assert.deepEqual(await getMeal('52772'), sample);
  assert.match(f.mock.calls[0].arguments[0], /lookup\.php\?i=52772$/);
});
test('missing detail raises error', async t => {
  mock(t, { meals: null });
  await assert.rejects(getMeal('000'), /could not be found/);
});
test('ingredients skip empty fields and retain measures', () => {
  assert.deepEqual(getIngredients(sample), [{ name: 'Chicken', measure: '2 breasts' }, { name: 'Rice', measure: '1 cup' }]);
});
test('instructions preserve nonempty paragraphs', () => {
  assert.deepEqual(getInstructions(sample), ['Cook rice.', 'Combine ingredients.']);
});
