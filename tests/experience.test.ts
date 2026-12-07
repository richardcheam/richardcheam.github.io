import test from 'node:test';
import assert from 'node:assert/strict';
import { employers } from '../src/data/experience.ts';
import { cvMapping, dateRange, experienceUrl, groupByEmployer } from '../src/lib/experience.ts';

test('employers are newest first', () => {
  assert.deepEqual(employers.map((e) => e.key), ['renault', 'ibisc', 'ensiie', 'paris-partners']);
  const starts = employers.map((e) => e.start);
  assert.deepEqual(starts, [...starts].sort().reverse());
});

test('renault uses the approved title', () => {
  assert.equal(employers[0].role, 'R&D AI Engineer');
});

test('groupByEmployer keeps empty employers and sorts by order', () => {
  const entries = [
    { id: 'b', data: { employer: 'ibisc', order: 2 } },
    { id: 'a', data: { employer: 'ibisc', order: 1 } },
  ];
  const groups = groupByEmployer(entries);
  assert.equal(groups.length, 4);
  assert.deepEqual(groups.find((g) => g.employer.key === 'ibisc')!.studies.map((s) => s.id), ['a', 'b']);
  assert.deepEqual(groups.find((g) => g.employer.key === 'renault')!.studies, []);
});

test('cvMapping builds absolute urls', () => {
  const entry = {
    id: 'ibisc-learned-optimisers',
    data: { employer: 'ibisc', order: 1, title: 'T', contribution: 'C', cv: { skills: ['JAX'], short: 'S', evidence: ['https://x'] } },
  };
  const [row] = cvMapping([entry], 'https://richardcheam.github.io');
  assert.equal(row.url, 'https://richardcheam.github.io/experience/ibisc-learned-optimisers/');
  assert.equal(row.role, 'Deep Learning Research Intern');
  assert.equal(row.employer, 'IBISC Laboratory');
  assert.deepEqual(row.skills, ['JAX']);
});

test('dateRange formats months', () => {
  assert.equal(dateRange({ ...employers[1], start: '2025-05', end: '2025-09' }), 'May 2025 – Sep 2025');
});

test('experienceUrl is the stable route', () => {
  assert.equal(experienceUrl('x'), '/experience/x/');
});

test('cvMapping lists rows newest employer first, then by order', () => {
  const mk = (id: string, employer: string, order: number) => ({ id, data: { employer, order, title: id, contribution: '', cv: { skills: [], short: '', evidence: [] } } });
  const rows = cvMapping([mk('p', 'paris-partners', 1), mk('r2', 'renault', 2), mk('i', 'ibisc', 1), mk('r1', 'renault', 1)], 'https://x.io');
  assert.deepEqual(rows.map((r) => r.title), ['r1', 'r2', 'i', 'p']);
});

test('site.js treats experience pages as editorial reading, like projects', async () => {
  const { readFileSync } = await import('node:fs');
  const js = readFileSync(new URL('../public/js/site.js', import.meta.url), 'utf8');
  const patterns = [...js.matchAll(/\/\^\\\/\(([^)]*)\)\(\\\/\|\$\)\//g)].map((m) => m[1]);
  assert.equal(patterns.length, 2);
  for (const p of patterns) assert.ok(p.split('|').includes('experience'), p);
});
