import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import typescript from 'typescript';

const source = await readFile(new URL('../src/utils/calendarData.ts', import.meta.url), 'utf8');
const compiled = typescript.transpileModule(source, {
  compilerOptions: { module: typescript.ModuleKind.ESNext },
}).outputText;
const { parseCalendarItems, parseOpenedCards } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
);

test('accepts valid calendar data including additional database fields', () => {
  const items = [{ id: 1, name: 'Song', youtube: '', _id: 'abc' }];
  assert.deepEqual(parseCalendarItems(items), items);
  assert.deepEqual(parseCalendarItems([]), []);
});

test('rejects malformed calendar data', () => {
  for (const value of [null, {}, [null], [{ id: '1', name: 'Song', youtube: '' }], [{ id: 1, name: 'Song' }]]) {
    assert.throws(() => parseCalendarItems(value), /Invalid calendar items/);
  }
});

test('accepts integer opened-card indices and rejects other cached values', () => {
  assert.deepEqual(parseOpenedCards([1, 24]), [1, 24]);
  for (const value of [null, {}, ['1'], [1.5]]) {
    assert.throws(() => parseOpenedCards(value), /Invalid opened cards/);
  }
});
