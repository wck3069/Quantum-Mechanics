/* ============================================================================
   home-perf.js · 量子力学首页量子场自适应画质与流畅调度策略（纯逻辑模块）
   根据设备核心数/内存/屏幕 DPR 与实时帧耗时自动切换画质档位，并允许用户手动切换。
   ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QM_HOME_PERF = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STORAGE_KEY = 'qm-home-perf';
  var VALID_MODES = ['auto', 'eco', 'high'];

  var TIER_PRESETS = {
    eco: {
      tier: 'eco',
      bgDprCap: 1.0,
      stageDprCap: 1.0,
      targetFps: 40,
      minFrameMs: 24,
      bgIntervalMs: 64,
      cloudSamplesDesktop: 160,
      cloudSamplesMobile: 95,
      fieldParticlesDesktop: 48,
      fieldParticlesMobile: 26,
      quarkRings: 1,
      glowLayers: 1,
      allowHiOnZoom: false
    },
    balanced: {
      tier: 'balanced',
      bgDprCap: 1.0,
      stageDprCap: 1.35,
      targetFps: 60,
      minFrameMs: 16,
      bgIntervalMs: 42,
      cloudSamplesDesktop: 280,
      cloudSamplesMobile: 160,
      fieldParticlesDesktop: 84,
      fieldParticlesMobile: 48,
      quarkRings: 2,
      glowLayers: 2,
      allowHiOnZoom: false
    },
    high: {
      tier: 'high',
      bgDprCap: 1.25,
      stageDprCap: 1.75,
      targetFps: 60,
      minFrameMs: 15.5,
      bgIntervalMs: 28,
      cloudSamplesDesktop: 420,
      cloudSamplesMobile: 220,
      fieldParticlesDesktop: 120,
      fieldParticlesMobile: 68,
      quarkRings: 3,
      glowLayers: 3,
      allowHiOnZoom: true
    }
  };

  function normalizeMode(mode) {
    return VALID_MODES.indexOf(mode) !== -1 ? mode : 'auto';
  }

  function nextMode(mode) {
    var cur = normalizeMode(mode);
    if (cur === 'auto') return 'eco';
    if (cur === 'eco') return 'high';
    return 'auto';
  }

  function modeLabel(mode, resolvedTier) {
    var m = normalizeMode(mode);
    if (m === 'eco') return '省电';
    if (m === 'high') return '高画质';
    return resolvedTier === 'eco' ? '自动·省电' : '自动·均衡';
  }

  function detectInitialTier(env) {
    env = env || {};
    if (env.reducedMotion) return 'eco';
    var cores = Number(env.hardwareConcurrency) || 0;
    var mem = Number(env.deviceMemory) || 0;
    var dpr = Number(env.devicePixelRatio) || 1;
    var pixels = (Number(env.innerWidth) || 1440) * (Number(env.innerHeight) || 900);
    if ((cores > 0 && cores <= 4) || (mem > 0 && mem <= 4)) return 'eco';
    if (dpr >= 2 && pixels >= 2200000 && cores > 0 && cores <= 8) return 'eco';
    return 'balanced';
  }

  function resolveTier(mode, autoTier) {
    var m = normalizeMode(mode);
    if (m === 'eco') return 'eco';
    if (m === 'high') return 'high';
    return autoTier === 'eco' ? 'eco' : 'balanced';
  }

  function getPreset(tier) {
    return TIER_PRESETS[tier] || TIER_PRESETS.balanced;
  }

  function computeCanvasDpr(rawDpr, tier) {
    var r = Math.max(1, Number(rawDpr) || 1);
    var p = getPreset(tier);
    return {
      bgDpr: Math.min(r, p.bgDprCap),
      stageDpr: Math.min(r, p.stageDprCap)
    };
  }

  function createWatchdog(opts) {
    opts = opts || {};
    var drawLimitMs = opts.drawLimitMs || 11.5;
    var deltaLimitMs = opts.deltaLimitMs || 28.0;
    var requiredSlowFrames = opts.requiredSlowFrames || 36;
    var warmupFrames = opts.warmupFrames || 18;
    var alpha = opts.emaAlpha || 0.14;

    var frames = 0;
    var slowStreak = 0;
    var emaDrawMs = 0;
    var emaDeltaMs = 16.7;
    var downgraded = false;

    return {
      reset: function () {
        frames = 0;
        slowStreak = 0;
        emaDrawMs = 0;
        emaDeltaMs = 16.7;
        downgraded = false;
      },
      sample: function (drawMs, frameDeltaMs, active) {
        if (!active || downgraded) return false;
        if (!isFinite(drawMs) || !isFinite(frameDeltaMs)) return false;
        if (frameDeltaMs > 180) return false;
        frames++;
        if (frames === 1) {
          emaDrawMs = drawMs;
          emaDeltaMs = frameDeltaMs;
        } else {
          emaDrawMs = emaDrawMs * (1 - alpha) + drawMs * alpha;
          emaDeltaMs = emaDeltaMs * (1 - alpha) + frameDeltaMs * alpha;
        }
        if (frames <= warmupFrames) return false;
        if (emaDrawMs > drawLimitMs || emaDeltaMs > deltaLimitMs) {
          slowStreak++;
          if (slowStreak >= requiredSlowFrames) {
            downgraded = true;
            return true;
          }
        } else if (slowStreak > 0) {
          slowStreak = Math.max(0, slowStreak - 2);
        }
        return false;
      },
      stats: function () {
        return {
          frames: frames,
          slowStreak: slowStreak,
          emaDrawMs: Number(emaDrawMs.toFixed(2)),
          emaDeltaMs: Number(emaDeltaMs.toFixed(2)),
          downgraded: downgraded
        };
      }
    };
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    TIER_PRESETS: TIER_PRESETS,
    normalizeMode: normalizeMode,
    nextMode: nextMode,
    modeLabel: modeLabel,
    detectInitialTier: detectInitialTier,
    resolveTier: resolveTier,
    getPreset: getPreset,
    computeCanvasDpr: computeCanvasDpr,
    createWatchdog: createWatchdog
  };
});
