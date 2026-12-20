import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import typescript from 'typescript';

const source = await readFile(new URL('../src/utils/youtube.ts', import.meta.url), 'utf8');
const compiled = typescript.transpileModule(source, {
  compilerOptions: { module: typescript.ModuleKind.ESNext },
}).outputText;
const { getYouTubeVideoId } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
);

test('extracts valid IDs from supported YouTube URLs', () => {
  const id = 'AbCdEf_123-';
  for (const url of [
    `https://www.youtube.com/watch?v=${id}`,
    `https://youtu.be/${id}`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
  ]) {
    assert.equal(getYouTubeVideoId(url), id);
  }
});

test('rejects invalid URLs, IDs, protocols, and lookalike hosts', () => {
  for (const url of [
    'not a URL',
    'https://www.youtube.com/watch?v=short',
    'https://youtube.com.example.org/watch?v=AbCdEf_123-',
    'javascript:alert(1)',
    'https://www.youtube.com/playlist?list=AbCdEf_123-',
  ]) {
    assert.equal(getYouTubeVideoId(url), null);
  }
});
