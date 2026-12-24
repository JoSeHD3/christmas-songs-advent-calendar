import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import typescript from 'typescript';

const source = await readFile(new URL('../src/utils/storageKeys.ts', import.meta.url), 'utf8');
const compiled = typescript.transpileModule(source, {
  compilerOptions: { module: typescript.ModuleKind.ESNext },
}).outputText;
const { clearSavedData } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
);

function createStorage() {
  const entries = new Map([
    ['songs', 'songs'],
    ['openedCards', 'song progress'],
    ['movies', 'movies'],
    ['openedMovieCards', 'movie progress'],
    ['christmasRecipes', 'recipes'],
    ['unrelated', 'other site data'],
  ]);
  return {
    entries,
    removeItem(key) { entries.delete(key); },
    clear() { entries.clear(); },
  };
}

test('clearing one catalog preserves the other catalogs and unrelated data', () => {
  for (const [scope, removed] of [
    ['songs', ['songs', 'openedCards']],
    ['movies', ['movies', 'openedMovieCards']],
    ['recipes', ['christmasRecipes']],
  ]) {
    const storage = createStorage();
    clearSavedData(storage, scope);
    for (const key of removed) assert.equal(storage.entries.has(key), false);
    for (const key of ['songs', 'openedCards', 'movies', 'openedMovieCards', 'christmasRecipes', 'unrelated']) {
      if (!removed.includes(key)) assert.equal(storage.entries.has(key), true);
    }
  }
});

test('clearing all removes unrelated local storage too', () => {
  const storage = createStorage();
  clearSavedData(storage, 'all');
  assert.equal(storage.entries.size, 0);
});

test('surfaces browser storage failures', () => {
  const storage = {
    removeItem() { throw new Error('Storage unavailable'); },
    clear() { throw new Error('Storage unavailable'); },
  };
  assert.throws(() => clearSavedData(storage, 'songs'), /Storage unavailable/);
  assert.throws(() => clearSavedData(storage, 'all'), /Storage unavailable/);
});
