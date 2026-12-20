// @ts-check
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import nextEnv from '@next/env';
import mongoose from 'mongoose';

/**
 * @param {{ mode?: string, uri?: string, file: string, directory?: string, read?: typeof readFile, database?: typeof mongoose }} options
 */
export async function seed({ mode: configuredMode, uri, file, directory, read = readFile, database = mongoose }) {
  const mode = configuredMode?.trim().toLowerCase();
  if (!mode || mode === 'production') {
    console.log('Test data seeding skipped: DEV_MODE is unset or production.');
    return;
  }

  /** @param {string} path */
  async function readOptional(path) {
    try {
      return await read(path, 'utf8');
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
        return undefined;
      }
      throw error;
    }
  }

  /** @type {unknown} */
  let data;
  const songs = directory ? await readOptional(resolve(directory, 'test.songs.json')) : undefined;
  const movies = directory ? await readOptional(resolve(directory, 'test.movies.json')) : undefined;
  if (songs !== undefined || movies !== undefined) {
    if (songs === undefined || movies === undefined) {
      throw new Error('test_data must contain both test.songs.json and test.movies.json.');
    }
    data = {
      songs: JSON.parse(songs.replace(/^\uFEFF/, '')),
      movies: JSON.parse(movies.replace(/^\uFEFF/, '')),
    };
  } else {
    const contents = await read(file, 'utf8');
    if (!contents.trim()) {
      console.log('Test data seeding skipped: data/test-data.json is empty.');
      return;
    }
    data = JSON.parse(contents.replace(/^\uFEFF/, ''));
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Test data must be an object containing songs and movies arrays.');
  }
  if (!('songs' in data) || !('movies' in data)) {
    throw new Error('Test data must contain songs and movies arrays.');
  }

  /** @type {('songs' | 'movies')[]} */
  const collections = ['songs', 'movies'];
  /** @type {Record<'songs' | 'movies', (import('../src/utils/interfaces').CalendarItem & { _id?: import('mongoose').Types.ObjectId })[]>} */
  const validated = { songs: [], movies: [] };
  for (const collection of collections) {
    const items = data[collection];
    if (!Array.isArray(items)) {
      throw new Error(`Test data must contain a ${collection} array.`);
    }

    const ids = new Set();
    const objectIds = new Set();
    for (const value of items) {
      /** @type {unknown} */
      const item = value;
      if (
        !item ||
        typeof item !== 'object' ||
        !('id' in item) ||
        typeof item.id !== 'number' ||
        !Number.isSafeInteger(item.id) ||
        !('name' in item) ||
        typeof item.name !== 'string' ||
        !('youtube' in item) ||
        typeof item.youtube !== 'string'
      ) {
        throw new Error(`Each ${collection} item needs an integer id, name, and youtube string.`);
      }
      if (ids.has(item.id)) {
        throw new Error(`Duplicate id in ${collection} test data.`);
      }
      ids.add(item.id);
      /** @type {import('mongoose').Types.ObjectId | undefined} */
      let objectId;
      if ('_id' in item) {
        const exportedId = item._id;
        if (
          !exportedId ||
          typeof exportedId !== 'object' ||
          !('$oid' in exportedId) ||
          typeof exportedId.$oid !== 'string' ||
          !/^[a-f\d]{24}$/i.test(exportedId.$oid)
        ) {
          throw new Error(`Invalid MongoDB ObjectId in ${collection} test data.`);
        }
        const normalizedId = exportedId.$oid.toLowerCase();
        if (objectIds.has(normalizedId)) {
          throw new Error(`Duplicate MongoDB ObjectId in ${collection} test data.`);
        }
        objectIds.add(normalizedId);
        objectId = new mongoose.Types.ObjectId(normalizedId);
      }
      validated[collection].push({ id: item.id, name: item.name, youtube: item.youtube, _id: objectId });
    }
  }

  if (validated.songs.length === 0 && validated.movies.length === 0) {
    console.log('Test data seeding skipped: both arrays are empty.');
    return;
  }
  if (!uri) {
    throw new Error('DB_URI is required to seed test data.');
  }

  try {
    await database.connect(uri);
    for (const collection of collections) {
      for (const { id, name, youtube, _id } of validated[collection]) {
        const records = database.connection.collection(collection);
        const seedId = Buffer.alloc(12);
        seedId.write('CSAC');
        seedId.writeBigInt64BE(BigInt(id), 4);
        try {
          await records.updateOne(
            { id },
            { $setOnInsert: { _id: _id ?? new mongoose.Types.ObjectId(seedId), id, name, youtube } },
            { upsert: true }
          );
        } catch (error) {
          // Concurrent starts can race to insert the same deterministic _id.
          if (
            !error ||
            typeof error !== 'object' ||
            !('code' in error) ||
            error.code !== 11000 ||
            !(await records.findOne({ id }))
          ) throw error;
        }
      }
    }
    console.log('Test data seeded; existing records were left unchanged.');
  } finally {
    await database.disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const isDev = process.env.NODE_ENV
    ? process.env.NODE_ENV !== 'production'
    : process.env.npm_lifecycle_event !== 'prestart';
  nextEnv.loadEnvConfig(process.cwd(), isDev);
  seed({
    mode: process.env.DEV_MODE,
    uri: process.env.DB_URI,
    file: resolve(process.cwd(), 'data', 'test-data.json'),
    directory: resolve(process.cwd(), 'test_data'),
  }).catch((error) => {
    console.error('Test data seeding failed:', error);
    process.exitCode = 1;
  });
}
