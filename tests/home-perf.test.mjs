import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const perf = require('../assets/home-perf.js');

test('home-perf: mode normalization and cycle', () => {
  assert.equal(perf.normalizeMode('eco'), 'eco');
  assert.equal(perf.normalizeMode('high'), 'high');
  assert.equal(perf.normalizeMode('bogus'), 'auto');
  assert.equal(perf.nextMode('auto'), 'eco');
  assert.equal(perf.nextMode('eco'), 'high');
  assert.equal(perf.nextMode('high'), 'auto');
  assert.equal(perf.modeLabel('eco', 'eco'), '省电');
  assert.equal(perf.modeLabel('auto', 'balanced'), '自动·均衡');
});

test('home-perf: initial tier detection respects reducedMotion and hardware budgets', () => {
  assert.equal(perf.detectInitialTier({ reducedMotion: true, hardwareConcurrency: 16, deviceMemory: 32 }), 'eco');
  assert.equal(perf.detectInitialTier({ hardwareConcurrency: 4, deviceMemory: 16 }), 'eco');
  assert.equal(perf.detectInitialTier({ hardwareConcurrency: 12, deviceMemory: 4 }), 'eco');
  assert.equal(perf.detectInitialTier({ hardwareConcurrency: 8, deviceMemory: 16, devicePixelRatio: 2, innerWidth: 1920, innerHeight: 1200 }), 'eco');
  assert.equal(perf.detectInitialTier({ hardwareConcurrency: 16, deviceMemory: 32, devicePixelRatio: 2, innerWidth: 1440, innerHeight: 900 }), 'balanced');
});

test('home-perf: DPR capping and tier resolution', () => {
  assert.equal(perf.resolveTier('auto', 'eco'), 'eco');
  assert.equal(perf.resolveTier('high', 'eco'), 'high');
  assert.deepEqual(perf.computeCanvasDpr(3, 'eco'), { bgDpr: 1.0, stageDpr: 1.0 });
  assert.deepEqual(perf.computeCanvasDpr(3, 'balanced'), { bgDpr: 1.0, stageDpr: 1.35 });
  assert.deepEqual(perf.computeCanvasDpr(1.5, 'high'), { bgDpr: 1.25, stageDpr: 1.5 });
});

test('home-perf: watchdog downgrades only on sustained slow frames and ignores tab-switch spikes', () => {
  const wd = perf.createWatchdog({ warmupFrames: 5, requiredSlowFrames: 4, drawLimitMs: 10, deltaLimitMs: 25 });
  // Tab switch spike should be ignored
  assert.equal(wd.sample(30, 500, true), false);
  // Warmup frames
  for (let i = 0; i < 5; i++) assert.equal(wd.sample(18, 35, true), false);
  // Sustained slow frames trigger downgrade on the 4th frame
  assert.equal(wd.sample(18, 35, true), false);
  assert.equal(wd.sample(18, 35, true), false);
  assert.equal(wd.sample(18, 35, true), false);
  assert.equal(wd.sample(18, 35, true), true);
  assert.equal(wd.stats().downgraded, true);
  // Subsequent calls stay quiet
  assert.equal(wd.sample(25, 40, true), false);
  wd.reset();
  assert.equal(wd.stats().frames, 0);
});
