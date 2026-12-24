import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { importRecipes } from './import-recipes.mjs';

const file = new URL('../data/christmas-recipes.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));

test('imports curated recipes without overwriting existing records or creating duplicates', async () => {
  const records = new Map([[data[0].id, { ...data[0], name: 'Existing name' }]]);
  const database = {
    async connect() {},
    async disconnect() {},
    connection: {
      collection(name) {
        assert.equal(name, 'recipes');
        return {
          async updateOne({ _id }, { $setOnInsert }, options) {
            assert.equal(options.upsert, true);
            if (!records.has(_id)) records.set(_id, $setOnInsert);
          },
        };
      },
    },
  };
  const options = { file, uri: 'mongodb://unused', database };
  await importRecipes(options);
  await importRecipes(options);
  assert.ok(data.length >= 70);
  assert.equal(records.size, data.length);
  assert.equal(records.get(data[0].id).name, 'Existing name');
});

test('rejects incomplete or duplicate data before connecting', async () => {
  const database = { connect() { throw new Error('Must not connect'); } };
  for (const invalid of [
    data.slice(0, 11),
    [...data.slice(0, 11), data[0]],
    [...data.slice(0, 11), { ...data[11], url: 'http://example.com/' }],
  ]) {
    await assert.rejects(importRecipes({
      file,
      uri: 'mongodb://unused',
      read: async () => JSON.stringify(invalid),
      database,
    }));
  }
});
