// @ts-check
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import nextEnv from '@next/env';
import mongoose from 'mongoose';

/**
 * @param {{ uri?: string, file: string, read?: typeof readFile, database?: typeof mongoose }} options
 */
export async function importRecipes({ uri, file, read = readFile, database = mongoose }) {
  /** @type {unknown} */
  const data = JSON.parse((await read(file, 'utf8')).replace(/^\uFEFF/, ''));
  if (!Array.isArray(data) || data.length < 12) {
    throw new Error('Recipe data must contain at least 12 recipes.');
  }

  const ids = new Set();
  const urls = new Set();
  for (const recipe of data) {
    if (
      !recipe || typeof recipe !== 'object' ||
      typeof recipe.id !== 'string' || !recipe.id.trim() ||
      typeof recipe.name !== 'string' || !recipe.name.trim() ||
      typeof recipe.description !== 'string' || !recipe.description.trim() ||
      typeof recipe.url !== 'string'
    ) {
      throw new Error('Each recipe needs an id, name, description, and URL.');
    }
    let url;
    try {
      url = new URL(recipe.url);
    } catch {
      throw new Error(`Invalid URL for recipe ${recipe.id}.`);
    }
    if (url.protocol !== 'https:' || url.username || url.password) {
      throw new Error(`Invalid URL for recipe ${recipe.id}.`);
    }
    if (ids.has(recipe.id) || urls.has(recipe.url)) {
      throw new Error('Recipe IDs and URLs must be unique.');
    }
    ids.add(recipe.id);
    urls.add(recipe.url);
  }
  if (!uri) throw new Error('DB_URI is required to import recipes.');

  try {
    await database.connect(uri);
    const collection = database.connection.collection('recipes');
    for (const { id, name, description, url } of data) {
      await collection.updateOne(
        { _id: id },
        { $setOnInsert: { _id: id, id, name, description, url } },
        { upsert: true }
      );
    }
    console.log(`Imported ${data.length} recipes; existing records were left unchanged.`);
  } finally {
    await database.disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');
  importRecipes({
    uri: process.env.DB_URI,
    file: resolve(process.cwd(), 'data', 'christmas-recipes.json'),
  }).catch((error) => {
    console.error('Recipe import failed:', error);
    process.exitCode = 1;
  });
}
