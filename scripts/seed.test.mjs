import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { seed } from './seed.mjs';

const execFileAsync = promisify(execFile);

test('production and unset modes never read the seed file', async () => {
  const read = () => {
    throw new Error('Seed file must not be read');
  };
  await seed({ mode: 'production', directory: 'test_data', read });
  await seed({ read });
});

test('empty data does not connect to MongoDB', async () => {
  const database = {
    connect() {
      throw new Error('Must not connect');
    },
  };
  await seed({ mode: 'development', read: async () => '', database });
  await seed({
    mode: 'development',
    read: async () => '{"songs":[],"movies":[]}',
    database,
  });
});

test('rejects invalid data before connecting', async () => {
  const database = {
    connect() {
      throw new Error('Must not connect');
    },
  };
  await assert.rejects(
    seed({
      mode: 'development',
      read: async () => '{"songs":[{"id":1,"name":"x","youtube":""},{"id":1,"name":"y","youtube":""}],"movies":[]}',
      database,
    }),
    /Duplicate id/
  );
});

test('repeated seeding adds missing IDs without changing existing records', async () => {
  const collections = {
    songs: new Map([[1, { id: 1, name: 'Existing', youtube: '' }]]),
    movies: new Map(),
  };
  const database = {
    async connect() {},
    async disconnect() {},
    connection: {
      collection(name) {
        return {
          async updateOne({ id }, { $setOnInsert }) {
            if (!collections[name].has(id)) collections[name].set(id, $setOnInsert);
          },
        };
      },
    },
  };
  const data = {
    songs: [
      { id: 1, name: 'Do not overwrite', youtube: '' },
      { id: 2, name: 'New song', youtube: '' },
    ],
    movies: [{ id: 1, name: 'New movie', youtube: '' }],
  };
  const options = { mode: 'development', uri: 'mongodb://unused', read: async () => JSON.stringify(data), database };
  await seed(options);
  await seed(options);
  assert.equal(collections.songs.size, 2);
  assert.equal(collections.movies.size, 1);
  assert.equal(collections.songs.get(1).name, 'Existing');
  assert.equal(collections.songs.get(2).name, 'New song');
});

test('startup loads the correct environment-specific mode', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'calendar-seed-test-'));
  try {
    await mkdir(join(directory, 'data'));
    await writeFile(join(directory, 'data', 'test-data.json'), '');
    await writeFile(join(directory, '.env.development'), 'DEV_MODE=development\n');
    await writeFile(join(directory, '.env.production'), 'DEV_MODE=production\n');
    const env = { ...process.env };
    delete env.DEV_MODE;
    delete env.NODE_ENV;
    const script = fileURLToPath(new URL('./seed.mjs', import.meta.url));
    const production = await execFileAsync(process.execPath, [script], {
      cwd: directory,
      env: { ...env, npm_lifecycle_event: 'prestart' },
    });
    const development = await execFileAsync(process.execPath, [script], {
      cwd: directory,
      env: { ...env, npm_lifecycle_event: 'predev' },
    });
    assert.match(production.stdout, /unset or production/);
    assert.match(development.stdout, /test-data\.json is empty/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('only ignores a duplicate-key race when the requested ID exists', async () => {
  const duplicate = Object.assign(new Error('duplicate key'), { code: 11000 });
  let existing = true;
  const database = {
    async connect() {},
    async disconnect() {},
    connection: {
      collection() {
        return {
          async updateOne() {
            throw duplicate;
          },
          async findOne() {
            return existing ? { id: 1 } : null;
          },
        };
      },
    },
  };
  const options = {
    mode: 'development',
    uri: 'mongodb://unused',
    read: async () => '{"songs":[{"id":1,"name":"x","youtube":""}],"movies":[]}',
    database,
  };
  await seed(options);
  existing = false;
  await assert.rejects(seed(options), duplicate);
});

test('seeds exported arrays with their MongoDB ObjectIds without overwriting existing IDs', async () => {
  const collections = {
    songs: new Map([[1, { id: 1, name: 'Existing', youtube: '' }]]),
    movies: new Map(),
  };
  const database = {
    async connect() {},
    async disconnect() {},
    connection: {
      collection(name) {
        return {
          async updateOne({ id }, { $setOnInsert }) {
            if (!collections[name].has(id)) collections[name].set(id, $setOnInsert);
          },
        };
      },
    },
  };
  const fixtures = {
    'test.songs.json': [
      { _id: { $oid: '0123456789abcdef01234567' }, id: 1, name: 'New value', youtube: '' },
      { _id: { $oid: '0123456789abcdef01234568' }, id: 2, name: 'New song', youtube: '' },
    ],
    'test.movies.json': [
      { _id: { $oid: '0123456789abcdef01234569' }, id: 1, name: 'New movie', youtube: '' },
    ],
  };
  const read = async (path) => {
    const name = Object.keys(fixtures).find((key) => path.endsWith(key));
    if (!name) throw new Error('Unexpected fallback read');
    return JSON.stringify(fixtures[name]);
  };
  const options = { mode: 'development', uri: 'mongodb://unused', directory: 'test_data', read, database };
  await seed(options);
  await seed(options);
  assert.equal(collections.songs.size, 2);
  assert.equal(collections.movies.size, 1);
  assert.equal(collections.songs.get(1).name, 'Existing');
  assert.equal(collections.songs.get(2)._id.toHexString(), '0123456789abcdef01234568');
  assert.equal(collections.movies.get(1)._id.toHexString(), '0123456789abcdef01234569');
});

test('rejects an incomplete export and invalid ObjectIds before connecting', async () => {
  const database = {
    connect() {
      throw new Error('Must not connect');
    },
  };
  const missingMovie = async (path) => {
    if (path.endsWith('test.songs.json')) return '[]';
    throw Object.assign(new Error('missing'), { code: 'ENOENT' });
  };
  await assert.rejects(
    seed({ mode: 'development', directory: 'test_data', read: missingMovie, database }),
    /must contain both/
  );
  const invalidId = async (path) => path.endsWith('test.songs.json')
    ? '[{"_id":{"$oid":"invalid"},"id":1,"name":"x","youtube":""}]'
    : '[]';
  await assert.rejects(
    seed({ mode: 'development', directory: 'test_data', read: invalidId, database }),
    /Invalid MongoDB ObjectId/
  );
});
