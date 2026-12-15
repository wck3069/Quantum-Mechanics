/* assets/qm-ai-panel.js — 量子力学悬浮 AI 助教面板（离线多因子检索 + 可选流式端点）
 * 自动按当前脚本 src 动态加载同源 assets/qm-offline-kb.js，默认离线零网络请求、零控制台报错。
 * 暴露全局 API：window.QM_AI = { open, close, ask }
 */
(function () {
  'use strict';
  if (typeof document === 'undefined' || document.getElementById('qm-ai-root')) return;

  var PANEL_SCRIPT_SRC = (document.currentScript && document.currentScript.getAttribute('src')) || '';
  if (!PANEL_SCRIPT_SRC) {
    var scripts = document.getElementsByTagName('script');
    for (var si = scripts.length - 1; si >= 0; si--) {
      var sSrc = scripts[si].getAttribute('src') || '';
      if (/qm-ai-panel\.js(\?|$|#)/.test(sSrc)) { PANEL_SCRIPT_SRC = sSrc; break; }
    }
  }
  var SITE_ROOT = PANEL_SCRIPT_SRC
    ? PANEL_SCRIPT_SRC.replace(/assets\/qm-ai-panel\.js(\?[^#]*)?(#.*)?$/, '')
    : '';
  var OFFLINE_KB_URL = PANEL_SCRIPT_SRC
    ? PANEL_SCRIPT_SRC.replace(/qm-ai-panel\.js(\?[^#]*)?(#.*)?$/, 'qm-offline-kb.js$1$2')
    : 'assets/qm-offline-kb.js';

  function resolveUrl(rel) {
    var u = String(rel == null ? '' : rel).trim();
    if (!u) return '';
    if (/^(?:javascript|data|vbscript):/i.test(u)) return '';
    if (/^(?:https?:)?\/\//i.test(u) || u.charAt(0) === '/' || u.charAt(0) === '#' || u.indexOf('./') === 0 || u.indexOf('../') === 0) {
      return u;
    }
    return SITE_ROOT + u;
  }

  /* ==================== 1. Styles (Zero Overlap with .qm-orbit-nav) ==================== */
  var CSS = [
    '#qm-ai-root{position:fixed;inset:0;z-index:70;pointer-events:none;font-family:"Plus Jakarta Sans","PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif;--qa-bg:rgba(7,13,28,.94);--qa-line:rgba(148,184,248,.18);--qa-line-hi:rgba(172,208,255,.34);--qa-text:#eef3ff;--qa-text2:#b5c4e4;--qa-muted:#8193bc;--qa-gold:#ffd27a;--qa-gold-hi:#ffe4a8;--qa-cyan:#6fe3ff;--qa-teal:#7ff0cf;}',
    '#qm-ai-root *{box-sizing:border-box}',
    '#qm-ai-root .qmai-launcher{position:fixed;right:16px;bottom:16px;height:42px;padding:0 15px;display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:999px;cursor:pointer;pointer-events:auto;color:var(--qa-text);font-size:13px;font-weight:600;letter-spacing:.02em;background:var(--qa-bg);border:1px solid rgba(255,210,122,.42);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 12px 32px rgba(2,5,16,.56);transition:transform .16s cubic-bezier(.16,1,.3,1),border-color .16s,background-color .16s;white-space:nowrap}',
    '#qm-ai-root .qmai-launcher:hover{transform:translateY(-2px);border-color:var(--qa-gold);background:rgba(13,22,44,.96)}',
    '#qm-ai-root .qmai-launcher:focus-visible{outline:2px solid var(--qa-gold);outline-offset:2px}',
    '#qm-ai-root .qmai-glyph{color:var(--qa-gold);font-size:14px;line-height:1}',
    /* 3D 实验室页：紧贴 .qm-orbit-nav (right:112px;bottom:10px) 右侧 100px 专属空位，零遮挡 */
    'body[data-qm-mx]:not([data-qm-page="neural"]) #qm-ai-root .qmai-launcher{right:12px;bottom:10px;height:34px;padding:0 11px;font-size:12px;border-radius:10px;max-width:92px}',
    'body[data-qm-mx]:not([data-qm-page="neural"]) #qm-ai-root .qmai-panel{bottom:54px;right:12px}',
    '@media (max-width:960px){body[data-qm-mx]:not([data-qm-page="neural"]) #qm-ai-root.qmai-has-orbit-ask .qmai-launcher{display:none !important}body[data-qm-mx]:not([data-qm-page="neural"]) #qm-ai-root:not(.qmai-has-orbit-ask) .qmai-launcher{top:8px;bottom:auto;right:10px;height:32px;padding:0 10px}}',
    '#qm-ai-root .qmai-panel{position:fixed;right:16px;bottom:68px;width:min(400px,calc(100vw - 24px));max-height:min(620px,78vh);display:flex;flex-direction:column;background:var(--qa-bg);border:1px solid var(--qa-line-hi);border-radius:14px;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 24px 58px rgba(2,5,16,.72);overflow:hidden;pointer-events:auto;color:var(--qa-text);font-size:13.5px}',
    '#qm-ai-root .qmai-panel[hidden]{display:none !important}',
    '@media (max-width:600px){#qm-ai-root .qmai-panel,body[data-qm-mx] #qm-ai-root .qmai-panel{left:10px;right:10px;width:auto;bottom:56px;max-height:74vh}}',
    '#qm-ai-root .qmai-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid var(--qa-line);background:linear-gradient(180deg,rgba(40,78,152,.22),transparent)}',
    '#qm-ai-root .qmai-hd-l{display:flex;flex-direction:column;gap:3px;min-width:0}',
    '#qm-ai-root .qmai-title{font-family:"Outfit","Plus Jakarta Sans","PingFang SC",sans-serif;font-size:15px;font-weight:700;letter-spacing:.02em;color:var(--qa-text)}',
    '#qm-ai-root .qmai-status{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--qa-text2)}',
    '#qm-ai-root .qmai-dot{width:7px;height:7px;border-radius:50%;background:var(--qa-teal);box-shadow:0 0 7px var(--qa-teal);flex:none}',
    '#qm-ai-root .qmai-dot.is-stream{background:var(--qa-cyan);box-shadow:0 0 7px var(--qa-cyan)}',
    '#qm-ai-root .qmai-close{width:30px;height:30px;border-radius:8px;border:1px solid var(--qa-line);background:rgba(148,184,248,.06);color:var(--qa-text2);cursor:pointer;font-size:16px;display:grid;place-items:center;flex:none}',
    '#qm-ai-root .qmai-close:hover{background:rgba(148,184,248,.14);border-color:var(--qa-line-hi);color:var(--qa-text)}',
    '#qm-ai-root .qmai-ctx{margin:9px 14px 0;padding:6px 10px;border-radius:8px;background:rgba(255,210,122,.10);border:1px solid rgba(255,210,122,.32);color:var(--qa-gold-hi);font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:8px}',
    '#qm-ai-root .qmai-ctx[hidden]{display:none !important}',
    '#qm-ai-root .qmai-ctx button{border:0;background:none;color:var(--qa-gold);cursor:pointer;font-size:14px;padding:0 2px}',
    '#qm-ai-root .qmai-msgs{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px;min-height:130px;overscroll-behavior:contain}',
    '#qm-ai-root .qmai-msgs::-webkit-scrollbar{width:5px}',
    '#qm-ai-root .qmai-msgs::-webkit-scrollbar-thumb{background:rgba(148,184,248,.22);border-radius:3px}',
    '#qm-ai-root .qmai-msg{display:flex;flex-direction:column;max-width:94%}',
    '#qm-ai-root .qmai-msg.is-user{align-self:flex-end;max-width:86%}',
    '#qm-ai-root .qmai-msg.is-bot{align-self:flex-start;width:96%}',
    '#qm-ai-root .qmai-bubble{padding:10px 12px;border-radius:11px;font-size:13.5px;line-height:1.65;word-break:break-word}',
    '#qm-ai-root .qmai-msg.is-user .qmai-bubble{background:rgba(111,227,255,.13);border:1px solid rgba(111,227,255,.32);border-radius:11px 11px 3px 11px}',
    '#qm-ai-root .qmai-msg.is-bot .qmai-bubble{background:rgba(16,26,52,.72);border:1px solid var(--qa-line);border-radius:11px 11px 11px 3px}',
    '#qm-ai-root .qmai-bubble p{margin:0 0 7px}',
    '#qm-ai-root .qmai-bubble p:last-child{margin-bottom:0}',
    '#qm-ai-root .qmai-bubble strong{color:#ffffff}',
    '#qm-ai-root .qmai-bubble code{font-family:"JetBrains Mono",monospace;font-size:12px;padding:1px 5px;border-radius:4px;background:rgba(148,184,248,.12);color:var(--qa-cyan)}',
    '#qm-ai-root .qmai-eq{margin:7px 0;padding:7px 10px;border-radius:7px;border:1px solid var(--qa-line);background:rgba(3,6,18,.72);text-align:center;overflow-x:auto;font-family:"STIX Two Math","Cambria Math","Latin Modern Math",Cambria,Georgia,serif;font-size:13.5px;line-height:1.55;color:#f5f9ff}',
    '#qm-ai-root .qmai-math{font-family:"STIX Two Math","Cambria Math","Latin Modern Math",Cambria,Georgia,serif;color:#f2f7ff}',
    '#qm-ai-root .qtex-frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .16em;line-height:1.08}',
    '#qm-ai-root .qtex-num{border-bottom:1px solid currentColor;padding:0 .16em}',
    '#qm-ai-root .qtex-den{padding:0 .16em}',
    '#qm-ai-root .qtex-sqrt{border-top:1px solid currentColor;padding:0 .1em;margin-left:1px}',
    '#qm-ai-root .qtex-hat,#qm-ai-root .qtex-vec,#qm-ai-root .qtex-bar{position:relative;display:inline-block}',
    '#qm-ai-root .qtex-hat::before{content:"^";position:absolute;top:-.44em;left:50%;transform:translateX(-50%);font-size:.76em;line-height:1}',
    '#qm-ai-root .qtex-vec::before{content:"→";position:absolute;top:-.34em;left:50%;transform:translateX(-50%);font-size:.64em;line-height:1}',
    '#qm-ai-root .qtex-bar{border-top:1px solid currentColor}',
    '#qm-ai-root .qmai-cards{display:grid;gap:6px;margin-top:8px}',
    '#qm-ai-root .qmai-card{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:8px;border:1px solid var(--qa-line);background:rgba(4,8,20,.68);text-decoration:none;color:var(--qa-text);font-size:12px;transition:border-color .15s,background-color .15s}',
    '#qm-ai-root .qmai-card:hover{border-color:rgba(111,227,255,.45);background:rgba(111,227,255,.10)}',
    '#qm-ai-root .qmai-card-l{display:flex;align-items:center;gap:7px;min-width:0}',
    '#qm-ai-root .qmai-badge{font-family:"JetBrains Mono",monospace;font-size:11.5px;padding:1px 6px;border-radius:5px;background:rgba(255,210,122,.15);color:var(--qa-gold-hi);flex:none}',
    '#qm-ai-root .qmai-card-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#qm-ai-root .qmai-card-go{color:var(--qa-cyan);font-size:11.5px;white-space:nowrap;flex:none}',
    '#qm-ai-root .qmai-meta{margin-top:4px;font-size:11.5px;color:var(--qa-muted)}',
    '#qm-ai-root .qmai-chips{display:flex;flex-direction:column;gap:5px;padding:0 14px 9px}',
    '#qm-ai-root .qmai-chips[hidden]{display:none !important}',
    '#qm-ai-root .qmai-chip{font:inherit;font-size:12px;padding:6px 10px;border-radius:8px;cursor:pointer;text-align:left;background:rgba(148,184,248,.06);border:1px solid var(--qa-line);color:var(--qa-text2);transition:background-color .15s,border-color .15s,color .15s}',
    '#qm-ai-root .qmai-chip:hover{background:rgba(111,227,255,.12);border-color:rgba(111,227,255,.38);color:var(--qa-text)}',
    '#qm-ai-root .qmai-composer{display:flex;gap:8px;padding:10px 14px;border-top:1px solid var(--qa-line);align-items:flex-end}',
    '#qm-ai-root .qmai-composer textarea{flex:1;resize:none;min-height:38px;max-height:110px;background:rgba(4,8,20,.78);border:1px solid var(--qa-line-hi);border-radius:9px;color:var(--qa-text);font:inherit;font-size:13.5px;padding:8px 10px;line-height:1.45}',
    '#qm-ai-root .qmai-composer textarea:focus-visible{outline:2px solid var(--qa-cyan);outline-offset:1px}',
    '#qm-ai-root .qmai-send{height:38px;padding:0 14px;border-radius:9px;border:1px solid var(--qa-gold);background:var(--qa-gold);color:#060a14;font-weight:700;font-size:13px;cursor:pointer;flex:none}',
    '#qm-ai-root .qmai-send:hover:not(:disabled){background:var(--qa-gold-hi)}',
    '#qm-ai-root .qmai-send:disabled{opacity:.5;cursor:not-allowed}',
    '#qm-ai-root .qmai-ft{padding:5px 14px 9px;font-size:11.5px;color:var(--qa-muted);text-align:center}'
  ].join('\n');

  var HTML = [
    '<div id="qm-ai-root">',
    '  <button id="qmai-launcher" class="qmai-launcher" type="button" aria-expanded="false" aria-label="打开问量子助教">',
    '    <span class="qmai-glyph" aria-hidden="true">✦</span><span>问量子</span>',
    '  </button>',
    '  <section id="qmai-panel" class="qmai-panel" role="dialog" aria-modal="false" aria-labelledby="qmai-title" hidden>',
    '    <div class="qmai-hd">',
    '      <div class="qmai-hd-l">',
    '        <span id="qmai-title" class="qmai-title">问量子 · 离线知识助教</span>',
    '        <div class="qmai-status"><span id="qmai-dot" class="qmai-dot"></span><span id="qmai-status-text">本地知识库就绪 · 离线检索</span></div>',
    '      </div>',
    '      <button type="button" id="qmai-close" class="qmai-close" aria-label="关闭问量子面板">×</button>',
    '    </div>',
    '    <div id="qmai-ctx" class="qmai-ctx" hidden>',
    '      <span id="qmai-ctx-text"></span>',
    '      <button type="button" id="qmai-ctx-clear" aria-label="清除当前上下文">×</button>',
    '    </div>',
    '    <div id="qmai-msgs" class="qmai-msgs" aria-live="polite"></div>',
    '    <div id="qmai-chips" class="qmai-chips"></div>',
    '    <div class="qmai-composer">',
    '      <textarea id="qmai-input" rows="1" placeholder="提问量子概念、公式或实验（Enter 发送）" aria-label="输入量子力学问题"></textarea>',
    '      <button id="qmai-send" class="qmai-send" type="button">发送</button>',
    '    </div>',
    '    <div class="qmai-ft">离线检索引自统一书稿与 27 个 3D 实验室 · 零外部依赖</div>',
    '  </section>',
    '</div>'
  ].join('\n');

  var styleEl = document.createElement('style');
  styleEl.id = 'qm-ai-style';
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);
  document.body.insertAdjacentHTML('beforeend', HTML);

  var root = document.getElementById('qm-ai-root');
  var launcher = document.getElementById('qmai-launcher');
  var panel = document.getElementById('qmai-panel');
  var dotEl = document.getElementById('qmai-dot');
  var statusEl = document.getElementById('qmai-status-text');
  var closeBtn = document.getElementById('qmai-close');
  var ctxEl = document.getElementById('qmai-ctx');
  var ctxText = document.getElementById('qmai-ctx-text');
  var ctxClear = document.getElementById('qmai-ctx-clear');
  var msgsEl = document.getElementById('qmai-msgs');
  var chipsEl = document.getElementById('qmai-chips');
  var inputEl = document.getElementById('qmai-input');
  var sendBtn = document.getElementById('qmai-send');

  var state = {
    open: false,
    inFlight: false,
    moduleId: null,
    chapterSlug: null,
    kb: window.QM_OFFLINE_KB || null,
    kbPromise: null,
    history: []
  };

  /* ==================== 2. Dynamic Offline KB Loader ==================== */
  function loadOfflineKb() {
    if (state.kb) return Promise.resolve(state.kb);
    if (window.QM_OFFLINE_KB) {
      state.kb = window.QM_OFFLINE_KB;
      return Promise.resolve(state.kb);
    }
    if (state.kbPromise) return state.kbPromise;
    state.kbPromise = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.id = 'qm-offline-kb-script';
      s.async = true;
      s.src = window.QM_OFFLINE_KB_URL || OFFLINE_KB_URL;
      s.onload = function () {
        state.kb = window.QM_OFFLINE_KB || null;
        if (state.kb) {
          detectContextFromPage(false);
          refreshContextUI();
        }
        resolve(state.kb);
      };
      s.onerror = function () {
        state.kbPromise = null;
        resolve(null);
      };
      (document.head || document.documentElement).appendChild(s);
    });
    return state.kbPromise;
  }

  /* ==================== 3. Compact Quantum TeX -> HTML Formatter ==================== */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var SYM = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ϵ',
    zeta: 'ζ', eta: 'η', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ',
    pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'ϕ', chi: 'χ',
    psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ',
    Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω', hbar: 'ℏ', ell: 'ℓ',
    infty: '∞', partial: '∂', nabla: '∇', times: '×', cdot: '·', pm: '±',
    mp: '∓', dagger: '†', oplus: '⊕', otimes: '⊗', approx: '≈', sim: '∼',
    equiv: '≡', propto: '∝', neq: '≠', le: '≤', leq: '≤', ge: '≥', geq: '≥',
    ll: '≪', gg: '≫', to: '→', rightarrow: '→', Rightarrow: '⇒', implies: '⇒',
    leftrightarrow: '↔', longrightarrow: '⟶', int: '∫', sum: '∑',
    langle: '⟨', rangle: '⟩', ldots: '…', cdots: '⋯', perp: '⊥', prime: '′',
    quad: '\u00a0\u00a0', qquad: '\u00a0\u00a0\u00a0\u00a0'
  };

  function texToHtml(tex) {
    var src = String(tex == null ? '' : tex)
      .replace(/\\begin\{(?:aligned|align\*?|cases|pmatrix|bmatrix)\}/g, '')
      .replace(/\\end\{(?:aligned|align\*?|cases|pmatrix|bmatrix)\}/g, '')
      .replace(/\\\\\s*(?:\[[^\]]*\])?/g, '\\\\');
    var i = 0, n = src.length;
    function arg() {
      while (i < n && /\s/.test(src.charAt(i))) i++;
      if (i >= n) return '';
      if (src.charAt(i) === '{') return grp();
      if (src.charAt(i) === '\\') return cmd();
      return esc(src.charAt(i++));
    }
    function grp() {
      if (src.charAt(i) === '{') i++;
      var out = seq('}');
      if (src.charAt(i) === '}') i++;
      return out;
    }
    function cmd() {
      i++;
      if (i >= n) return '';
      var ch = src.charAt(i);
      if (ch === '\\') { i++; return '<br>'; }
      if (ch === ',') { i++; return '&#8201;'; }
      if (ch === ';' || ch === ':' || ch === ' ') { i++; return ' '; }
      if (ch === '!') { i++; return ''; }
      if (!/[A-Za-z]/.test(ch)) { i++; return esc(ch); }
      var c = '';
      while (i < n && /[A-Za-z]/.test(src.charAt(i))) c += src.charAt(i++);
      if (c === 'frac' || c === 'dfrac' || c === 'tfrac') {
        var a = arg(), b = arg();
        return '<span class="qtex-frac"><span class="qtex-num">' + a + '</span><span class="qtex-den">' + b + '</span></span>';
      }
      if (c === 'sqrt') {
        if (src.charAt(i) === '[') { var cl = src.indexOf(']', i); if (cl !== -1) i = cl + 1; }
        return '√<span class="qtex-sqrt">' + arg() + '</span>';
      }
      if (c === 'hat' || c === 'vec' || c === 'bar' || c === 'overline') {
        return '<span class="qtex-' + (c === 'overline' ? 'bar' : c) + '">' + arg() + '</span>';
      }
      if (c === 'text' || c === 'mathrm' || c === 'operatorname' || c === 'mathcal' || c === 'mathbb') return arg();
      if (c === 'mathbf' || c === 'boldsymbol' || c === 'bm') return '<b>' + arg() + '</b>';
      if (c === 'left' || c === 'right' || c === 'bigl' || c === 'bigr' || c === 'displaystyle' || c === 'limits') {
        if ((c === 'left' || c === 'right') && src.charAt(i) === '.') i++;
        return '';
      }
      if (c === 'xrightarrow') { arg(); return '→'; }
      if (c === 'sin' || c === 'cos' || c === 'tan' || c === 'cot' || c === 'ln' || c === 'exp' || c === 'Re' || c === 'Im') return c + ' ';
      if (SYM[c]) return SYM[c];
      return esc(c);
    }
    function seq(end) {
      var out = '';
      while (i < n) {
        var c = src.charAt(i);
        if (end && c === end) break;
        if (c === '\\') out += cmd();
        else if (c === '{') out += grp();
        else if (c === '_') { i++; out += '<sub>' + arg() + '</sub>'; }
        else if (c === '^') { i++; out += '<sup>' + arg() + '</sup>'; }
        else if (c === '&' || c === '~') { i++; out += ' '; }
        else { i++; out += esc(c); }
      }
      return out;
    }
    return seq(null);
  }

  function formatInline(text) {
    var s = esc(text);
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, function (_, m) {
      return '<div class="qmai-eq">' + texToHtml(m.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) + '</div>';
    });
    s = s.replace(/\$([^$\n]+?)\$/g, function (_, m) {
      return '<span class="qmai-math">' + texToHtml(m.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) + '</span>';
    });
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    return s;
  }

  /* ==================== 4. Context Sensing & Dynamic Quick Questions ==================== */
  var CHAPTER_PROMPTS = {
    '01-birth': [
      '普朗克能量子假设如何消除瑞利–金斯的紫外灾难？',
      '光电效应与康普顿散射分别验证了光子的什么粒子属性？',
      '德布罗意圆周驻波条件如何导出玻尔角动量量子化？'
    ],
    '02-wavefunction': [
      '单电子双缝干涉中路径探测为什么会破坏干涉条纹？',
      '态叠加原理里的交叉干涉项在物理上起什么作用？',
      '自由高斯波包为什么会色散展宽？群速度由什么决定？'
    ],
    '03-1d': [
      '有限深对称方势阱与无限深势阱的本征解有什么区别？',
      '势垒贯穿中 E < U₀ 的隧道效应和 E > U₀ 共振透射是什么？',
      '线性谐振子为什么存在非零的零点能 ½ℏω？'
    ],
    '04-operators': [
      '厄米算符的三大核心性质（实本征值、正交、完备）是什么？',
      '不对易算符 [Â, B̂] 如何决定一般 Robertson 不确定度下界？',
      '埃伦费斯特定理在什么势场下让期望值严格遵循经典轨道？'
    ],
    '05-central': [
      '氢原子主量子数 n、角量子数 l、磁量子数 m 如何决定节点数？',
      '径向方程中的有效离心势垒 l(l+1)ℏ²/(2mr²) 有什么物理作用？',
      '氢原子为什么会出现 n² 简并，外磁场下正常塞曼怎样分裂？'
    ],
    '06-representation': [
      '幺正变换 A′ = U†AU 为什么保持算符的本征值和迹不变？',
      '坐标表象波函数 ψ(x) 与动量表象 ϕ(p) 之间是什么变换关系？',
      '薛定谔绘景与海森堡绘景如何保证可观测量期望值完全等价？'
    ],
    '07-perturbation': [
      '两能级系统中为什么会出现“避免交叉”与能级排斥？',
      '非简并微扰论中基态二级能量修正 ΔE₀⁽²⁾ 为什么恒为负？',
      '氢原子 n=2 简并微扰的线性斯塔克效应为什么会产生永久偶极？'
    ],
    '08-spin': [
      '级联斯特恩–盖拉赫实验与 Bloch 球如何体现自旋测量坍缩？',
      'Clebsch–Gordan 系数在角动量耦合基与非耦合基间起什么作用？',
      '为什么电子自旋 g=2 会导致反常塞曼效应与朗德因子 g_J？'
    ]
  };

  var MODULE_PROMPTS = {
    M1: ['普朗克辐射公式在长波和短波极限下如何分别退化？', '什么是紫外灾难？能量均分定理错在哪里？', '维恩位移定律与斯特藩–玻尔兹曼四次方律怎么写？'],
    M5: ['玻恩统计解释中 |ψ|² 的物理含义与归一化条件是什么？', '干涉可见度 V 与路径可区分度 D 满足什么互补关系？', '单电子逐个发射时为什么依然会出现干涉条纹？'],
    M9: ['方势垒贯穿中 E < U₀ 时波函数在垒内呈什么形式？', '什么条件下会出现透射系数 T = 1 的共振透射？', '几率流密度守恒如何保证 R + T = 1？'],
    M11: ['谐振子能级 E_n = (n+1/2)ℏω 的零点能与不确定度有什么关系？', '什么是 Glauber 相干态？为什么它振荡不展宽？', '厄米多项式的宇称和节点数怎么数？'],
    M16: ['氢原子 3D 电子云的径向节点数和角节点数公式是什么？', '氢原子 1s、2s、2p 轨道的波函数形态有什么区别？', '为什么氢原子能量只依赖主量子数 n 而不依赖 l？'],
    M24: ['氢原子 n=2 四重简并态在外电场下哪些态发生杂化？', '为什么氢原子基态 n=1 没有一级线性斯塔克效应？', '久期方程如何确定简并微扰的零级好波函数？'],
    M25: ['泡利矩阵满足怎样的对易与反对易关系？', 'Bloch 球上的极角 θ 如何对应自旋测量概率 cos²(θ/2)？', '级联 Z→X→Z 斯特恩–盖拉赫实验说明了什么？']
  };

  var DEFAULT_PROMPTS = [
    '氢原子 3D 电子云的径向节点与角节点怎么数？',
    '什么是量子隧道效应与共振透射？',
    '厄米算符、对易关系与不确定度之间有什么联系？'
  ];

  function detectContextFromPage(overwrite) {
    if (!overwrite && (state.moduleId || state.chapterSlug)) return;
    var mx = document.body.getAttribute('data-qm-mx') || document.documentElement.getAttribute('data-qm-mx') || '';
    var chap = document.body.getAttribute('data-qm-chap') || document.documentElement.getAttribute('data-qm-chap') || '';
    var path = (window.location && window.location.pathname) || '';

    if (!mx) {
      var mMatch = path.match(/\/modules\/([^/]+)\//);
      if (mMatch && state.kb && state.kb.modules) {
        for (var i = 0; i < state.kb.modules.length; i++) {
          if (state.kb.modules[i].slug === mMatch[1]) {
            mx = state.kb.modules[i].milestone;
            chap = chap || state.kb.modules[i].chapter;
            break;
          }
        }
      }
    }
    if (!chap) {
      var cMatch = path.match(/\/chapters\/([^/]+)\//);
      if (cMatch) chap = cMatch[1];
    }
    if (mx && !chap && state.kb && state.kb.modules) {
      var mod = findModule(mx);
      if (mod) chap = mod.chapter;
    }
    if (mx) state.moduleId = mx;
    if (chap) state.chapterSlug = chap;
  }

  function findModule(idOrSlug) {
    if (!idOrSlug || !state.kb || !state.kb.modules) return null;
    var up = String(idOrSlug).toUpperCase();
    for (var i = 0; i < state.kb.modules.length; i++) {
      var m = state.kb.modules[i];
      if (m.milestone === up || m.id === up || m.slug === idOrSlug) return m;
    }
    return null;
  }

  function findChapter(slugOrId) {
    if (!slugOrId || !state.kb || !state.kb.chapters) return null;
    var up = String(slugOrId).toUpperCase();
    for (var i = 0; i < state.kb.chapters.length; i++) {
      var c = state.kb.chapters[i];
      if (c.slug === slugOrId || c.milestone === up || c.id === up) return c;
    }
    return null;
  }

  function refreshContextUI() {
    var mod = findModule(state.moduleId);
    var ch = findChapter(state.chapterSlug || (mod && mod.chapter));
    if (mod) {
      ctxText.textContent = '当前实验 ' + mod.milestone + ' · ' + mod.title;
      ctxEl.hidden = false;
    } else if (state.moduleId) {
      ctxText.textContent = '当前实验 ' + state.moduleId;
      ctxEl.hidden = false;
    } else if (ch) {
      ctxText.textContent = '当前章节 ' + ch.milestone + ' · ' + ch.title;
      ctxEl.hidden = false;
    } else if (state.chapterSlug) {
      ctxText.textContent = '当前章节 · ' + state.chapterSlug;
      ctxEl.hidden = false;
    } else {
      ctxEl.hidden = true;
    }
    renderQuickChips();
  }

  function renderQuickChips() {
    if (!chipsEl) return;
    var list = (state.moduleId && MODULE_PROMPTS[state.moduleId]) ||
      (state.chapterSlug && CHAPTER_PROMPTS[state.chapterSlug]) ||
      DEFAULT_PROMPTS;
    chipsEl.innerHTML = '';
    list.slice(0, 3).forEach(function (q) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qmai-chip';
      btn.textContent = '↗ ' + q;
      btn.addEventListener('click', function () {
        ask(q);
      });
      chipsEl.appendChild(btn);
    });
  }

  /* ==================== 5. Multi-Factor Local Quantum Retrieval Engine ==================== */
  var SYNONYMS = [
    ['黑体', '普朗克 planck 紫外灾难 瑞利 金斯 维恩 斯特藩 辐射'],
    ['光电', '光量子 爱因斯坦 逸出功 遏止电势 密立根 阈值'],
    ['康普顿', 'compton 散射 光子动量 波长偏移 反冲电子'],
    ['玻尔', 'bohr 定态 跃迁 角动量量子化 德布罗意 物质波 驻波'],
    ['双缝', '玻恩 born 概率密度 归一化 路径探测 互补 干涉'],
    ['叠加', 'hilbert 希尔伯特 相位 交叉项 线性叠加'],
    ['波包', '高斯 群速度 色散 展宽 含时薛定谔 几率流'],
    ['势阱', '无限深 有限深 宇称 超越方程 不简并 束缚态'],
    ['隧穿', '隧道 势垒 贯穿 tunneling 共振透射 透射系数'],
    ['delta', 'δ 势 导数跃变 唯一束缚态'],
    ['δ', 'delta 势 导数跃变 唯一束缚态'],
    ['谐振子', 'harmonic 厄米多项式 hermite 零点能 相干态 glauber'],
    ['厄米', 'hermitian 算符 实本征值 正交 完备 对易'],
    ['不确定', '海森堡 heisenberg robertson 压缩态 维格纳 wigner'],
    ['埃伦费斯特', 'ehrenfest 守恒量 期望演化 位力 海尔曼 费曼'],
    ['球谐', '角动量 spherical 节面 空间量子化 中心力场'],
    ['氢原子', '电子云 径向 轨道 节点 库仑 拉盖尔 简并 巴尔末 塞曼'],
    ['电子云', '氢原子 轨道 切片 径向节点 角节点 3d'],
    ['径向', '离心势垒 最可几半径 球方势阱 r2'],
    ['塞曼', 'zeeman 磁矩 玻尔磁子 正常塞曼 反常塞曼 朗德 帕邢'],
    ['狄拉克', 'dirac 表象 幺正变换 完备性 矩阵 左矢 右矢'],
    ['动量表象', '坐标表象 傅里叶 平面波 帕塞瓦尔 对偶'],
    ['绘景', '薛定谔绘景 海森堡绘景 时间演化算符 等价'],
    ['微扰', 'perturbation 非简并 简并 二级修正 避免交叉 能级排斥 久期'],
    ['斯塔克', 'stark 外电场 极化率 杂化 偶极'],
    ['自旋', 'spin 泡利 pauli 斯特恩 盖拉赫 bloch 旋量 坍缩'],
    ['耦合', 'cg clebsch gordan 旋轨 精细结构 钠黄双线 总角动量'],
    ['朗德', 'lande g=2 反常塞曼 帕邢 巴克']
  ];

  function expandQuery(q) {
    var low = String(q || '').toLowerCase();
    var extra = [];
    for (var i = 0; i < SYNONYMS.length; i++) {
      if (low.indexOf(SYNONYMS[i][0]) !== -1) extra.push(SYNONYMS[i][1]);
    }
    return extra.length ? (q + ' ' + extra.join(' ')) : q;
  }

  function cjkBigrams(str) {
    var out = Object.create(null);
    var s = String(str || '');
    for (var i = 0; i < s.length - 1; i++) {
      var a = s.charAt(i), b = s.charAt(i + 1);
      if (/[\u4e00-\u9fff]/.test(a) && /[\u4e00-\u9fff]/.test(b)) {
        out[a + b] = 1;
      }
    }
    return out;
  }

  function cjkChars(str) {
    var out = Object.create(null);
    var m = String(str || '').match(/[\u4e00-\u9fff]/g) || [];
    for (var i = 0; i < m.length; i++) out[m[i]] = 1;
    return out;
  }

  function latinTokens(str) {
    var arr = String(str || '').toLowerCase().match(/[a-z][a-z0-9_]*|[0-9]+(?:\.[0-9]+)?|[ψφλℏωδσμν]/g) || [];
    var set = Object.create(null);
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].length >= 1) set[arr[i]] = 1;
    }
    return set;
  }

  function overlapCount(mapA, mapB) {
    var hits = 0;
    for (var k in mapA) {
      if (mapB[k]) hits++;
    }
    return hits;
  }

  function localSearch(query) {
    var kb = state.kb;
    if (!kb || !Array.isArray(kb.chunks)) {
      return {
        answer: '本地量子知识库正在加载中，请稍候一秒再试。',
        formulas: [],
        cards: []
      };
    }

    var rawQ = String(query || '').trim();
    var expanded = expandQuery(rawQ);
    var rawLow = rawQ.toLowerCase();
    var qBi = cjkBigrams(rawQ);
    var expBi = cjkBigrams(expanded);
    var qCh = cjkChars(rawQ);
    var qLat = latinTokens(expanded);
    var isDeictic = /(这节|本章|当前|本实验|这里|怎么理解|核心公式|总结|要点)/.test(rawQ);
    var explicitMod = rawQ.match(/\b(M\d{1,2})\b/i);
    var explicitChap = rawQ.match(/\b(C[1-8])\b/i);
    var explicitModId = explicitMod ? explicitMod[1].toUpperCase() : null;
    var explicitChapId = explicitChap ? explicitChap[1].toUpperCase() : null;

    var scoredChunks = kb.chunks.map(function (c) {
      var title = c.title || '';
      var tagsStr = (c.tags || []).join(' ');
      var kwStr = (c.keywords || []).join(' ');
      var body = (c.summary || '') + ' ' + (c.text || '');
      var formStr = (c.formulas || []).join(' ');

      var sc = 0;
      // Direct ID / milestone hits
      if (explicitModId && c.modules && c.modules.indexOf(explicitModId) !== -1) sc += 42;
      if (explicitChapId && c.chapter_id === explicitChapId) sc += 26;

      // Exact phrase matches
      if (title.toLowerCase().indexOf(rawLow) !== -1 && rawLow.length >= 2) sc += 38;
      if (tagsStr.toLowerCase().indexOf(rawLow) !== -1 && rawLow.length >= 2) sc += 32;

      // Chinese bigrams (weighted: title > tags/keywords > body)
      var tBi = cjkBigrams(title);
      var tgBi = cjkBigrams(tagsStr + ' ' + kwStr);
      var bBi = cjkBigrams(body);
      sc += overlapCount(qBi, tBi) * 14;
      sc += overlapCount(qBi, tgBi) * 10;
      sc += overlapCount(qBi, bBi) * 3.5;
      sc += overlapCount(expBi, tBi) * 4.5;
      sc += overlapCount(expBi, tgBi) * 3.5;
      sc += overlapCount(expBi, bBi) * 1.2;

      // Single-char safety net for short queries
      var tCh = cjkChars(title + ' ' + tagsStr);
      sc += overlapCount(qCh, tCh) * 1.4;

      // Latin / symbol / formula match
      var fLat = latinTokens(title + ' ' + tagsStr + ' ' + kwStr + ' ' + formStr);
      sc += overlapCount(qLat, fLat) * 6.5;

      // Context boost
      if (state.moduleId && c.modules && c.modules.indexOf(state.moduleId) !== -1) {
        sc += isDeictic ? 34 : 7;
      } else if (state.chapterSlug && c.chapter === state.chapterSlug) {
        sc += isDeictic ? 18 : 3.5;
      }

      // Slight boost for rich manuscript & module entries
      if (c.kind === 'manuscript' && c.formulas && c.formulas.length) sc += 1.5;
      if (c.kind === 'module') sc += 1.2;

      return { chunk: c, score: sc };
    });

    scoredChunks.sort(function (a, b) { return b.score - a.score; });

    var top = scoredChunks.filter(function (x) { return x.score > 2.5; }).slice(0, 4);
    if (!top.length) {
      // Fall back to current context module/chapter if available
      if (state.moduleId) {
        top = scoredChunks.filter(function (x) {
          return x.chunk.modules && x.chunk.modules.indexOf(state.moduleId) !== -1;
        }).slice(0, 3);
      }
    }

    if (!top.length) {
      return {
        answer: '在本地知识库中暂未找到与「' + rawQ + '」高度匹配的条目。建议尝试关键词如 **黑体辐射、双缝干涉、隧道效应、厄米算符、氢原子电子云、表象变换、斯塔克效应、泡利矩阵**，或打开跨章知识星云按章节浏览。',
        formulas: [],
        cards: [{ badge: '星云', title: '打开跨章知识星云全图', href: 'neural/index.html', action: '浏览 →' }]
      };
    }

    // Identify primary module & manuscript chunks
    var bestModId = null;
    var bestMs = null;
    var secondaryMs = null;
    var formulas = [];
    var seenF = Object.create(null);

    top.forEach(function (item) {
      var c = item.chunk;
      if (!bestModId && c.modules && c.modules.length) bestModId = c.modules[0];
      if ((c.kind === 'manuscript' || c.kind === 'theory' || c.kind === 'glossary') && !bestMs) bestMs = c;
      else if ((c.kind === 'manuscript' || c.kind === 'theory') && !secondaryMs && c.id !== (bestMs && bestMs.id)) secondaryMs = c;
      (c.formulas || []).forEach(function (f) {
        if (formulas.length < 3 && !seenF[f]) {
          seenF[f] = 1;
          formulas.push(f);
        }
      });
    });

    var mod = findModule(bestModId);
    if (mod && formulas.length < 2) {
      (mod.formulas || []).forEach(function (f) {
        if (formulas.length < 3 && !seenF[f]) {
          seenF[f] = 1;
          formulas.push(f);
        }
      });
    }

    // Synthesize clear answer paragraphs
    var paras = [];
    if (bestMs) {
      var secTag = bestMs.secno ? ('§' + bestMs.secno + ' ') : '';
      paras.push('**' + secTag + bestMs.title + '**：' + bestMs.summary);
    }
    if (mod && (!bestMs || mod.summary !== bestMs.summary)) {
      paras.push('**对应 3D 实验（' + mod.milestone + ' · ' + mod.title + '）**：' + mod.summary);
    }
    if (secondaryMs) {
      var sTag = secondaryMs.secno ? ('§' + secondaryMs.secno + ' ') : '';
      paras.push('**延伸关联 · ' + sTag + secondaryMs.title + '**：' + secondaryMs.summary);
    }

    // Build one-click jump cards
    var cards = [];
    var seenHref = Object.create(null);
    function addCard(badge, title, href, action) {
      if (!href || seenHref[href]) return;
      seenHref[href] = 1;
      cards.push({ badge: badge, title: title, href: href, action: action });
    }

    if (mod) {
      addCard(mod.milestone, mod.title, mod.sim, '3D 实验 →');
      addCard('书稿', (bestMs && bestMs.title) ? bestMs.title : (mod.title + ' 书稿'), (bestMs && bestMs.href) || mod.book_anchor || mod.book, '读小节 →');
      addCard('星云', '在跨章知识星云中定位 ' + mod.milestone, 'neural/index.html?focus=' + encodeURIComponent(mod.milestone), '看脉络 →');
    } else if (bestMs) {
      addCard(bestMs.secno || '速查', bestMs.title, bestMs.href, '直达 →');
    }

    return {
      answer: paras.join('\n\n'),
      formulas: formulas,
      cards: cards
    };
  }

  /* ==================== 6. Optional Streaming Endpoint Support ==================== */
  function getConfiguredEndpoint() {
    if (typeof window.QM_AI_ENDPOINT === 'string' && window.QM_AI_ENDPOINT.trim()) {
      return window.QM_AI_ENDPOINT.trim();
    }
    return '';
  }

  function queryConfiguredEndpoint(endpoint, question, bubbleEl, metaEl) {
    var payload = {
      question: question,
      module: state.moduleId,
      chapter: state.chapterSlug,
      history: state.history.slice(-6)
    };
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    return fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream, application/json, text/plain'
      },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var ctype = (res.headers.get('content-type') || '').toLowerCase();
      if (ctype.indexOf('application/json') !== -1) {
        return res.json().then(function (data) {
          var ans = (data && (data.answer || data.content || data.text)) || '';
          renderBotBubble(bubbleEl, ans, [], []);
          metaEl.textContent = '流式端点回答';
          return ans;
        });
      }
      if (!res.body || typeof res.body.getReader !== 'function') {
        return res.text().then(function (txt) {
          renderBotBubble(bubbleEl, txt, [], []);
          metaEl.textContent = '端点回答';
          return txt;
        });
      }
      var reader = res.body.getReader();
      var decoder = new TextDecoder('utf-8');
      var acc = '';
      var buf = '';
      var lastRender = 0;
      function pump() {
        return reader.read().then(function (chunk) {
          if (chunk.done) {
            renderBotBubble(bubbleEl, acc, [], []);
            msgsEl.scrollTop = msgsEl.scrollHeight;
            metaEl.textContent = '流式 AI 回答';
            return acc;
          }
          var piece = decoder.decode(chunk.value, { stream: true });
          if (ctype.indexOf('text/event-stream') !== -1) {
            buf += piece;
            var lines = buf.split('\n');
            buf = lines.pop() || '';
            lines.forEach(function (ln) {
              var t = ln.trim();
              if (t.indexOf('data:') === 0) {
                var body = t.slice(5).trim();
                if (!body || body === '[DONE]') return;
                try {
                  var j = JSON.parse(body);
                  var delta = (j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content) ||
                    j.delta || j.token || j.answer || '';
                  acc += delta;
                } catch (e) {
                  acc += body;
                }
              }
            });
          } else {
            acc += piece;
          }
          var now = Date.now();
          if (now - lastRender >= 60) {
            lastRender = now;
            renderBotBubble(bubbleEl, acc, [], []);
            msgsEl.scrollTop = msgsEl.scrollHeight;
          }
          return pump();
        });
      }
      return pump();
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  /* ==================== 7. Message Rendering & Actions ==================== */
  function renderBotBubble(bubbleEl, text, formulas, cards) {
    var html = String(text || '').split(/\n{2,}/).filter(Boolean).map(function (p) {
      return '<p>' + formatInline(p) + '</p>';
    }).join('');
    if (formulas && formulas.length) {
      html += formulas.map(function (f) {
        return '<div class="qmai-eq">' + texToHtml(f) + '</div>';
      }).join('');
    }
    if (cards && cards.length) {
      html += '<div class="qmai-cards">' + cards.map(function (c) {
        return '<a class="qmai-card" href="' + esc(resolveUrl(c.href)) + '">' +
          '<span class="qmai-card-l"><span class="qmai-badge">' + esc(c.badge) + '</span>' +
          '<span class="qmai-card-t">' + esc(c.title) + '</span></span>' +
          '<span class="qmai-card-go">' + esc(c.action || '打开 →') + '</span></a>';
      }).join('') + '</div>';
    }
    bubbleEl.innerHTML = html || '<p>…</p>';
  }

  function appendUserMsg(text) {
    var wrap = document.createElement('div');
    wrap.className = 'qmai-msg is-user';
    var b = document.createElement('div');
    b.className = 'qmai-bubble';
    b.textContent = text;
    wrap.appendChild(b);
    msgsEl.appendChild(wrap);
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }

  function createBotMsg(initialMeta) {
    var wrap = document.createElement('div');
    wrap.className = 'qmai-msg is-bot';
    var b = document.createElement('div');
    b.className = 'qmai-bubble';
    b.innerHTML = '<p>正在检索本地量子知识库…</p>';
    var meta = document.createElement('div');
    meta.className = 'qmai-meta';
    meta.textContent = initialMeta || '';
    wrap.appendChild(b);
    wrap.appendChild(meta);
    msgsEl.appendChild(wrap);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return { wrap: wrap, bubble: b, meta: meta };
  }

  function open(opts) {
    if (opts && typeof opts === 'object') {
      if (opts.module !== undefined) state.moduleId = opts.module || null;
      if (opts.chapter !== undefined) state.chapterSlug = opts.chapter || null;
    } else {
      detectContextFromPage(false);
    }

    var endpoint = getConfiguredEndpoint();
    if (endpoint) {
      dotEl.className = 'qmai-dot is-stream';
      statusEl.textContent = '已配置自定义流式端点 · 支持离线兜底';
    } else {
      dotEl.className = 'qmai-dot';
      statusEl.textContent = '本地知识库就绪 · 离线多因子检索';
    }

    state.open = true;
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    refreshContextUI();
    loadOfflineKb();

    if (opts && typeof opts.question === 'string' && opts.question.trim()) {
      ask(opts.question);
    } else {
      setTimeout(function () { try { inputEl.focus(); } catch (e) {} }, 40);
    }
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    try { launcher.focus(); } catch (e) {}
  }

  function ask(question, opts) {
    var q = String(question == null ? inputEl.value : question).trim();
    if (!q || state.inFlight) return;
    if (!state.open) open(opts);
    else if (opts) {
      if (opts.module !== undefined) state.moduleId = opts.module || null;
      if (opts.chapter !== undefined) state.chapterSlug = opts.chapter || null;
      refreshContextUI();
    }

    state.inFlight = true;
    sendBtn.disabled = true;
    inputEl.value = '';
    if (chipsEl) chipsEl.hidden = true;

    appendUserMsg(q);
    state.history.push({ role: 'user', content: q });
    var bot = createBotMsg('');
    var endpoint = getConfiguredEndpoint();

    var runPromise;
    if (endpoint) {
      runPromise = queryConfiguredEndpoint(endpoint, q, bot.bubble, bot.meta).catch(function () {
        return loadOfflineKb().then(function () {
          var res = localSearch(q);
          renderBotBubble(bot.bubble, res.answer, res.formulas, res.cards);
          bot.meta.textContent = '端点不可用 · 已切换本地离线检索';
          return res.answer;
        });
      });
    } else {
      runPromise = loadOfflineKb().then(function () {
        var res = localSearch(q);
        renderBotBubble(bot.bubble, res.answer, res.formulas, res.cards);
        bot.meta.textContent = '本地离线检索 · 统一书稿 & 3D 实验室';
        return res.answer;
      });
    }

    runPromise.then(function (ansText) {
      if (ansText) state.history.push({ role: 'assistant', content: ansText });
      msgsEl.scrollTop = msgsEl.scrollHeight;
      state.inFlight = false;
      sendBtn.disabled = false;
    });
  }

  /* ==================== 8. Event Wiring & Orbit Nav Sync ==================== */
  function syncOrbitAskPresence() {
    var hasAsk = !!document.querySelector('.qm-orbit-nav [data-qm-nav="ask"]');
    root.classList.toggle('qmai-has-orbit-ask', hasAsk);
  }

  launcher.addEventListener('click', function () {
    if (state.open) close(); else open();
  });
  closeBtn.addEventListener('click', close);
  ctxClear.addEventListener('click', function () {
    state.moduleId = null;
    state.chapterSlug = null;
    refreshContextUI();
  });
  sendBtn.addEventListener('click', function () { ask(); });
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      ask();
    } else if (e.key === 'Escape') {
      close();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.open) close();
  });
  document.addEventListener('click', function (e) {
    if (!state.open) return;
    var t = e.target;
    if (panel.contains(t) || launcher.contains(t)) return;
    if (t.closest && (t.closest('[data-qm-nav="ask"]') || t.closest('[data-ask-ai]'))) return;
    close();
  });

  // Initial welcome message
  var welcome = createBotMsg('本地离线模式 · 零网络依赖');
  renderBotBubble(
    welcome.bubble,
    '你好！我是**问量子**助教。可直接点击下方与当前页相关的快捷问题，或输入任意量子力学概念、公式、实验编号（如 `M16`、`隧道效应`、`泡利矩阵`）。',
    [],
    []
  );

  function initContext() {
    syncOrbitAskPresence();
    detectContextFromPage(true);
    refreshContextUI();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContext);
  } else {
    initContext();
  }
  setTimeout(initContext, 120);

  window.QM_AI = {
    open: open,
    close: close,
    ask: ask,
    toggle: function () { if (state.open) close(); else open(); },
    loadOfflineKb: loadOfflineKb,
    localSearch: localSearch
  };
})();
