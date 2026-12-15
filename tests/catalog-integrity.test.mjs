import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function loadVmGlobal(rel, propName, extraCtx = {}) {
  const ctx = {
    window: {},
    globalThis: {},
    document: { readyState: 'loading', addEventListener: () => {} },
    location: { pathname: '/', search: '' },
    ...extraCtx,
  };
  ctx.globalThis = ctx.window;
  vm.runInNewContext(readText(rel), ctx, { filename: rel });
  return ctx.window[propName];
}

test('data/chapters.json has 8 chapters (C1–C8) covering M1–M27 without omissions or duplicates', () => {
  const chaps = readJson('data/chapters.json').chapters;
  assert.equal(chaps.length, 8, 'Expected exactly 8 chapters');

  const seenMods = new Set();
  const orderedMods = [];

  chaps.forEach((ch, idx) => {
    assert.equal(ch.n, idx + 1, `Chapter index mismatch for ${ch.slug}`);
    assert.equal(ch.milestone, `C${idx + 1}`, `Expected C${idx + 1}, got ${ch.milestone}`);
    assert.ok(fs.existsSync(path.join(ROOT, ch.sim)), `Missing chapter portal: ${ch.sim}`);
    assert.ok(fs.existsSync(path.join(ROOT, ch.book)), `Missing chapter book: ${ch.book}`);
    assert.ok(Array.isArray(ch.modules) && ch.modules.length > 0, `${ch.milestone} must list modules`);

    for (const mid of ch.modules) {
      assert.ok(!seenMods.has(mid), `Duplicate module ${mid} across chapters`);
      seenMods.add(mid);
      orderedMods.push(mid);
    }
  });

  const expected = Array.from({ length: 27 }, (_, i) => `M${i + 1}`);
  assert.deepEqual(orderedMods, expected, 'Chapter module coverage must strictly equal M1–M27');
});

test('data/modules.json has 27 modules (M1–M27) with valid standalone 3D lab HTML contracts', () => {
  const mods = readJson('data/modules.json').modules;
  assert.equal(mods.length, 27, 'Expected exactly 27 modules');

  const seenSlugs = new Set();
  const seenSims = new Set();

  mods.forEach((m, idx) => {
    const expectedId = `M${idx + 1}`;
    assert.equal(m.milestone, expectedId, `Expected ${expectedId} at index ${idx}, got ${m.milestone}`);
    assert.ok(!seenSlugs.has(m.slug), `Duplicate slug: ${m.slug}`);
    seenSlugs.add(m.slug);
    assert.ok(!seenSims.has(m.sim), `Duplicate sim path: ${m.sim}`);
    seenSims.add(m.sim);
    assert.ok(!m.sim.includes('?'), `Module sim path must not contain query params: ${m.sim}`);

    const simPath = path.join(ROOT, m.sim);
    assert.ok(fs.existsSync(simPath), `Missing module HTML on disk: ${m.sim}`);
    assert.ok(fs.existsSync(path.join(ROOT, m.book)), `Missing module book HTML: ${m.book}`);

    const html = readText(m.sim);
    assert.ok(
      html.includes(`data-qm-mx="${m.milestone}"`),
      `${m.sim} missing exact data-qm-mx="${m.milestone}"`
    );
    assert.ok(html.includes('qm-lab3d.css'), `${m.sim} missing qm-lab3d.css`);
    assert.ok(html.includes('qm-lab3d.js'), `${m.sim} missing qm-lab3d.js`);
    assert.ok(html.includes('qm-seq.js'), `${m.sim} missing qm-seq.js`);
    assert.ok(html.includes('qm-ai-panel.js'), `${m.sim} missing qm-ai-panel.js`);
    assert.ok(html.includes('renderSelfTestPanel'), `${m.sim} missing renderSelfTestPanel`);
    assert.ok(
      /selftest=1|get\(['"]selftest['"]\)\s*===?\s*['"]1['"]/.test(html),
      `${m.sim} missing selftest=1 hook`
    );
  });
});

test('assets/qm-seq.js SEQ matches data/modules.json 100% in order, slug, mx, chap, and title', () => {
  const mods = readJson('data/modules.json').modules;
  const qmSeq = loadVmGlobal('assets/qm-seq.js', 'QM_SEQ');
  assert.ok(qmSeq && Array.isArray(qmSeq.list), 'QM_SEQ.list must be exported');
  assert.equal(qmSeq.list.length, 27, 'QM_SEQ.list must contain 27 entries');

  for (let i = 0; i < 27; i++) {
    assert.equal(qmSeq.list[i].mx, mods[i].milestone, `QM_SEQ[${i}].mx mismatch`);
    assert.equal(qmSeq.list[i].slug, mods[i].slug, `QM_SEQ[${i}].slug mismatch`);
    assert.equal(qmSeq.list[i].chap, mods[i].chapter, `QM_SEQ[${i}].chap mismatch`);
    assert.equal(qmSeq.list[i].title, mods[i].title, `QM_SEQ[${i}].title mismatch`);
  }
});

test('data/links.json has valid M1–M27 endpoints, zero self-loops, and non-empty labels', () => {
  const mods = readJson('data/modules.json').modules;
  const validIds = new Set(mods.map((m) => m.milestone));
  const links = readJson('data/links.json').links;

  assert.equal(links.length, 47, 'Expected 47 cross-module links');
  const seenPairs = new Set();

  links.forEach((lk, idx) => {
    assert.ok(validIds.has(lk.from), `Link #${idx} invalid from=${lk.from}`);
    assert.ok(validIds.has(lk.to), `Link #${idx} invalid to=${lk.to}`);
    assert.notEqual(lk.from, lk.to, `Link #${idx} is a self-loop on ${lk.from}`);
    assert.ok(typeof lk.label === 'string' && lk.label.trim().length > 0, `Link #${idx} missing label`);
    const key = `${lk.from}->${lk.to}`;
    assert.ok(!seenPairs.has(key), `Duplicate directed link ${key}`);
    seenPairs.add(key);
  });
});

test('all 10 legacy compatibility redirect pages exist and resolve to valid target files', () => {
  const legacyPages = [
    'catalog.html',
    'orbitals.html',
    'radial.html',
    'levels.html',
    'modules/well/index.html',
    'modules/tunneling/index.html',
    'modules/wavepacket/index.html',
    'modules/harmonic/index.html',
    'modules/perturbation/index.html',
    'modules/spin/index.html',
  ];

  assert.equal(legacyPages.length, 10);

  for (const rel of legacyPages) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Missing legacy redirect page: ${rel}`);
    const html = readText(rel);

    const metaMatch = html.match(/<meta\s+http-equiv="refresh"\s+content="0;\s*url=([^"]+)"/i);
    assert.ok(metaMatch, `Legacy page ${rel} missing meta refresh redirect`);

    const targetRaw = metaMatch[1].split('#')[0].split('?')[0];
    const resolved = path.resolve(path.dirname(abs), targetRaw);
    assert.ok(
      fs.existsSync(resolved),
      `Legacy redirect ${rel} points to missing target: ${metaMatch[1]}`
    );

    const jsMatch = html.match(/location\.replace\(['"]([^'"]+)['"]/);
    assert.ok(jsMatch, `Legacy page ${rel} missing JS location.replace redirect`);
    assert.equal(jsMatch[1], metaMatch[1], `Meta vs JS redirect mismatch in ${rel}`);
  }
});

test('neural/data.js, assets/qm-offline-kb.js, and data/knowledge.json are structurally valid and complete', () => {
  const chaps = readJson('data/chapters.json').chapters;
  const mods = readJson('data/modules.json').modules;
  const links = readJson('data/links.json').links;
  const kbJson = readJson('data/knowledge.json');
  const offlineKb = loadVmGlobal('assets/qm-offline-kb.js', 'QM_OFFLINE_KB');
  const neural = loadVmGlobal('neural/data.js', 'QM_NEURAL_DATA');

  // 1. data/knowledge.json
  assert.equal(kbJson.chapters.length, 8);
  assert.equal(kbJson.modules.length, 27);
  assert.ok(kbJson.chunks.length >= 90, `Expected rich chunks in knowledge.json, got ${kbJson.chunks.length}`);
  for (const m of kbJson.modules) {
    assert.ok(m.formulas.length > 0, `knowledge.json module ${m.id} has 0 formulas`);
    assert.ok(m.sections.length > 0, `knowledge.json module ${m.id} has 0 manuscript sections`);
    assert.ok(m.chunk_ids.length > 0, `knowledge.json module ${m.id} has 0 chunk_ids`);
  }
  assert.ok(kbJson.chunks.some((c) => c.kind === 'theory'), 'knowledge.json missing theory.html entries');
  assert.ok(kbJson.chunks.some((c) => c.kind === 'glossary'), 'knowledge.json missing glossary entries');

  // 2. assets/qm-offline-kb.js
  assert.ok(offlineKb && typeof offlineKb.built_at === 'string', 'QM_OFFLINE_KB.built_at missing');
  assert.equal(offlineKb.chapters.length, 8, 'QM_OFFLINE_KB must have 8 chapters');
  assert.equal(offlineKb.modules.length, 27, 'QM_OFFLINE_KB must have 27 modules');
  assert.equal(offlineKb.chunks.length, kbJson.chunks.length, 'QM_OFFLINE_KB chunk count mismatch');

  const kbCoveredMods = new Set();
  for (const c of offlineKb.chunks) {
    for (const mid of (c.modules || [])) kbCoveredMods.add(mid);
  }
  for (const m of mods) {
    assert.ok(kbCoveredMods.has(m.milestone), `QM_OFFLINE_KB missing chunks for ${m.milestone}`);
  }

  // 3. neural/data.js
  assert.ok(neural, 'QM_NEURAL_DATA must be exported');
  assert.equal(neural.chapters.length, 8, 'neural/data.js must have 8 chapter nodes');
  assert.equal(neural.modules.length, 27, 'neural/data.js must have 27 module nodes');
  assert.ok(Array.isArray(neural.concepts) && neural.concepts.length >= 24, 'neural/data.js missing concepts');

  // Verify each chapter has 3-4 curated concept nodes
  const conceptsPerChap = new Map(chaps.map((c) => [c.milestone, 0]));
  const nodeIds = new Set([
    ...neural.chapters.map((c) => c.id),
    ...neural.modules.map((m) => m.id),
    ...neural.concepts.map((k) => k.id),
  ]);

  for (const k of neural.concepts) {
    assert.ok(conceptsPerChap.has(k.chapter_id), `Concept ${k.id} invalid chapter_id=${k.chapter_id}`);
    conceptsPerChap.set(k.chapter_id, conceptsPerChap.get(k.chapter_id) + 1);
    assert.ok(nodeIds.has(k.module), `Concept ${k.id} invalid module=${k.module}`);
    const bookFile = k.book.split('#')[0];
    assert.ok(fs.existsSync(path.join(ROOT, bookFile)), `Concept ${k.id} missing book file ${bookFile}`);
  }
  for (const [cid, cnt] of conceptsPerChap.entries()) {
    assert.ok(cnt >= 3 && cnt <= 4, `Chapter ${cid} must have 3–4 curated concepts, got ${cnt}`);
  }

  // Verify edges completeness & integrity
  const belongsEdges = neural.edges.filter((e) => e.kind === 'belongs');
  const conceptEdges = neural.edges.filter((e) => e.kind === 'concept');
  const linkEdges = neural.edges.filter((e) => e.kind === 'link');
  assert.equal(belongsEdges.length, 27, 'Expected 27 chapter->module belongs edges');
  assert.equal(conceptEdges.length, neural.concepts.length, 'Expected 1 concept edge per curated concept');
  assert.equal(linkEdges.length, links.length, 'Expected all 47 data/links.json edges in neural/data.js');

  for (const e of neural.edges) {
    assert.ok(nodeIds.has(e.source), `Edge ${e.id} invalid source=${e.source}`);
    assert.ok(nodeIds.has(e.target), `Edge ${e.id} invalid target=${e.target}`);
    assert.notEqual(e.source, e.target, `Self-loop edge ${e.id}`);
  }
});

test('neural UI, qm-ai-panel, sitemap.xml, and robots.txt are complete and zero-localhost clean', () => {
  for (const rel of ['neural/index.html', 'neural/style.css', 'neural/graph.js', 'neural/chunk.js', 'neural/data.js']) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing neural asset: ${rel}`);
  }

  const neuralHtml = readText('neural/index.html');
  assert.ok(neuralHtml.includes('favicon.svg'), 'neural/index.html missing favicon');
  assert.ok(neuralHtml.includes('qm-ai-panel.js'), 'neural/index.html missing qm-ai-panel.js');
  assert.ok(neuralHtml.includes('./data.js'), 'neural/index.html missing ./data.js');
  assert.ok(neuralHtml.includes('./chunk.js'), 'neural/index.html missing ./chunk.js');
  assert.ok(neuralHtml.includes('./graph.js'), 'neural/index.html missing ./graph.js');

  // Pure function check on neural/chunk.js
  const chunkApi = loadVmGlobal('neural/chunk.js', 'QMChunk');
  assert.ok(chunkApi && typeof chunkApi.texToHtml === 'function', 'QMChunk.texToHtml missing');
  const rendered = chunkApi.texToHtml('\\frac{\\hbar^2}{2m} \\hat{p}_x \\psi');
  assert.ok(rendered.includes('ℏ') && rendered.includes('ψ') && rendered.includes('qtex-frac'), 'Unexpected texToHtml output');

  // Ensure qm-ai-panel.js contains zero hardcoded localhost/127.0.0.1 references
  const aiPanelSrc = readText('assets/qm-ai-panel.js');
  assert.ok(!/localhost|127\.0\.0\.1/.test(aiPanelSrc), 'qm-ai-panel.js must not hardcode localhost/127.0.0.1');
  assert.ok(aiPanelSrc.includes('QM_OFFLINE_KB'), 'qm-ai-panel.js must integrate QM_OFFLINE_KB');
  assert.ok(aiPanelSrc.includes('QM_AI_ENDPOINT'), 'qm-ai-panel.js must support optional QM_AI_ENDPOINT');

  // Verify sitemap.xml & robots.txt
  const sitemap = readText('sitemap.xml');
  const robots = readText('robots.txt');
  const chaps = readJson('data/chapters.json').chapters;
  const mods = readJson('data/modules.json').modules;

  assert.ok(sitemap.includes('<urlset'), 'sitemap.xml missing <urlset>');
  assert.ok(sitemap.includes('/neural/index.html'), 'sitemap.xml missing neural/index.html');
  assert.ok(sitemap.includes('/theory.html'), 'sitemap.xml missing theory.html');
  assert.ok(sitemap.includes('/manuscript/index.html'), 'sitemap.xml missing manuscript/index.html');
  assert.ok(sitemap.includes('/lectures/index.html'), 'sitemap.xml missing lectures/index.html');
  assert.ok(sitemap.includes('/lectures/book.html'), 'sitemap.xml missing lectures/book.html');
  for (const c of chaps) {
    assert.ok(sitemap.includes(c.sim), `sitemap.xml missing ${c.sim}`);
    assert.ok(sitemap.includes(c.book), `sitemap.xml missing ${c.book}`);
  }
  for (const m of mods) {
    assert.ok(sitemap.includes(m.sim), `sitemap.xml missing ${m.sim}`);
  }
  assert.ok(!/localhost|127\.0\.0\.1/.test(sitemap), 'sitemap.xml must not contain localhost');
  assert.ok(robots.includes('Sitemap:') && robots.includes('sitemap.xml'), 'robots.txt missing Sitemap directive');
});
