import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import typescript from 'typescript';

const source = await readFile(new URL('../src/utils/recipeData.ts', import.meta.url), 'utf8');
const compiled = typescript.transpileModule(source, {
  compilerOptions: { module: typescript.ModuleKind.ESNext },
}).outputText;
const { parseRecipes, parseRecipeSelection } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
);

const recipes = Array.from({ length: 12 }, (_, index) => ({
  id: `recipe-${index}`,
  name: `Recipe ${index}`,
  description: 'A festive dish.',
  url: `https://example.com/recipe-${index}`,
}));

test('accepts a complete distinct recipe selection and its progress', () => {
  assert.deepEqual(parseRecipes(recipes), recipes);
  assert.deepEqual(parseRecipeSelection({ recipes, revealedCount: 0 }), { recipes, revealedCount: 0 });
  assert.deepEqual(parseRecipeSelection({ recipes, revealedCount: 12 }), { recipes, revealedCount: 12 });
});

test('rejects incomplete, repeated, or unsafe recipes', () => {
  for (const invalid of [
    recipes.slice(0, 11),
    [...recipes.slice(0, 11), recipes[0]],
    [...recipes.slice(0, 11), { ...recipes[11], url: recipes[0].url }],
    [...recipes.slice(0, 11), { ...recipes[11], url: 'javascript:alert(1)' }],
    [...recipes.slice(0, 11), { ...recipes[11], description: '' }],
  ]) {
    assert.throws(() => parseRecipes(invalid), /Invalid recipe selection/);
  }
});

test('rejects malformed or out-of-range saved progress', () => {
  for (const revealedCount of [-1, 13, 1.5, '1', null]) {
    assert.throws(() => parseRecipeSelection({ recipes, revealedCount }), /Invalid saved recipe selection/);
  }
  assert.throws(() => parseRecipeSelection({ recipes: [], revealedCount: 0 }), /Invalid recipe selection/);
});
