// Checks the built site (dist/). Skipped until `npm run build` has run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const built = existsSync(new URL('index.html', dist));
const read = (p: string) => readFileSync(new URL(p, dist), 'utf8');
const SITE = 'https://richardcheam.github.io';

const studiesDir = new URL('../src/content/experience/', import.meta.url);
const studies = readdirSync(studiesDir)
  .filter((f) => /\.mdx?$/.test(f))
  .map((f) => ({ slug: f.replace(/\.mdx?$/, ''), draft: /^published:\s*false\s*$/m.test(readFileSync(new URL(f, studiesDir), 'utf8')) }));

test('nav links to experience first', { skip: !built && 'run npm run build first' }, () => {
  const home = read('index.html');
  const first = home.match(/<a class="site-nav__item"[^>]*>/)![0];
  assert.match(first, /href="\/experience\/"/);
  assert.match(first, /data-mega-target="experience"/);
  assert.match(home, /data-mega-panel="experience"/);
});

test('sitemap lists the index and every published case study', { skip: !built && 'run npm run build first' }, () => {
  const sitemap = read('sitemap.xml');
  assert.ok(sitemap.includes(`<loc>${SITE}/experience/</loc>`));
  for (const s of studies.filter((s) => !s.draft)) assert.ok(sitemap.includes(`${SITE}/experience/${s.slug}/`), s.slug);
});

test('mapping endpoint is valid json with absolute urls', { skip: !built && 'run npm run build first' }, () => {
  const rows = JSON.parse(read('experience.json'));
  assert.ok(Array.isArray(rows) && rows.length > 0);
  for (const r of rows) assert.ok(r.url.startsWith(`${SITE}/experience/`), r.url);
});

test('unpublished studies stay out', { skip: !built && 'run npm run build first' }, () => {
  const surfaces = [read('sitemap.xml'), read('experience.json'), read('experience/index.html'), read('index.html')];
  for (const s of studies.filter((s) => s.draft)) {
    for (const text of surfaces) assert.ok(!text.includes(`/experience/${s.slug}/`), s.slug);
    assert.ok(!existsSync(new URL(`experience/${s.slug}/index.html`, dist)), s.slug);
  }
});

test('existing routes still exist', { skip: !built && 'run npm run build first' }, () => {
  for (const p of ['index', 'blog/index', 'projects/index', 'paper-reviews/index', 'cv/index', 'contact/index', 'projects/decisionops/index']) {
    assert.ok(existsSync(new URL(`${p}.html`, dist)), p);
  }
});
