/* neural/chunk.js — Pure quantum manuscript & LaTeX block parser + offline TeX fallback renderer.
 * Exposes window.QMChunk in browser and module.exports in Node. */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanTex(tex) {
    var s = String(tex == null ? '' : tex).trim();
    s = s.replace(/\\label\{[^}]*\}/g, '').replace(/\\tag\{[^}]*\}/g, '');
    s = s.replace(/\\boldsymbol\b/g, '\\mathbf');
    return s.trim();
  }

  var TEX_SYM = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ϵ',
    zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
    lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', varpi: 'ϖ', rho: 'ρ',
    varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ', phi: 'φ',
    varphi: 'ϕ', chi: 'χ', psi: 'ψ', omega: 'ω',
    Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
    Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
    hbar: 'ℏ', ell: 'ℓ', infty: '∞', partial: '∂', nabla: '∇',
    times: '×', cdot: '·', pm: '±', mp: '∓', ast: '∗', star: '⋆', dagger: '†',
    oplus: '⊕', otimes: '⊗', circ: '∘', bullet: '•',
    approx: '≈', sim: '∼', simeq: '≃', cong: '≅', equiv: '≡', propto: '∝',
    neq: '≠', ne: '≠', le: '≤', leq: '≤', ge: '≥', geq: '≥', ll: '≪', gg: '≫',
    to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐',
    implies: '⇒', iff: '⇔', leftrightarrow: '↔', mapsto: '↦', longrightarrow: '⟶',
    uparrow: '↑', downarrow: '↓',
    int: '∫', oint: '∮', sum: '∑', prod: '∏',
    langle: '⟨', rangle: '⟩', ldots: '…', cdots: '⋯', dots: '…',
    perp: '⊥', parallel: '∥', in: '∈', notin: '∉', subset: '⊂', supset: '⊃',
    forall: '∀', exists: '∃', prime: '′', degree: '°',
    Re: 'Re', Im: 'Im', therefore: '∴', because: '∵',
    quad: '\u00a0\u00a0', qquad: '\u00a0\u00a0\u00a0\u00a0',
    ' ': '\u00a0'
  };

  var FUNC_NAMES = {
    sin: 1, cos: 1, tan: 1, cot: 1, sec: 1, csc: 1, sinh: 1, cosh: 1, tanh: 1,
    arcsin: 1, arccos: 1, arctan: 1, ln: 1, log: 1, exp: 1, max: 1, min: 1,
    lim: 1, det: 1, tr: 1, Tr: 1, arg: 1, deg: 1
  };

  function texToHtml(tex) {
    var src = String(tex == null ? '' : tex);
    // Strip begin/end environment wrappers cleanly while preserving \\ line breaks
    src = src.replace(/\\begin\{(?:aligned|align\*?|cases|pmatrix|bmatrix|matrix)\}/g, '');
    src = src.replace(/\\end\{(?:aligned|align\*?|cases|pmatrix|bmatrix|matrix)\}/g, '');
    src = src.replace(/\\\\\s*(?:\[[^\]]*\])?/g, '\\\\');
    var i = 0;
    var n = src.length;

    function parseArg() {
      while (i < n && /\s/.test(src.charAt(i))) i++;
      if (i >= n) return '';
      if (src.charAt(i) === '{') return parseGroup();
      if (src.charAt(i) === '\\') return parseCommand();
      var ch = src.charAt(i++);
      return esc(ch);
    }

    function parseGroup() {
      if (src.charAt(i) === '{') i++;
      var out = parseSeq('}');
      if (src.charAt(i) === '}') i++;
      return out;
    }

    function parseCommand() {
      i++; // skip '\'
      if (i >= n) return '';
      var ch = src.charAt(i);
      if (ch === '\\') { i++; return '<br>'; }
      if (ch === ',') { i++; return '&#8201;'; }
      if (ch === ';' || ch === ':' || ch === ' ') { i++; return ' '; }
      if (ch === '!') { i++; return ''; }
      if (!/[A-Za-z]/.test(ch)) { i++; return esc(ch); }
      var cmd = '';
      while (i < n && /[A-Za-z]/.test(src.charAt(i))) cmd += src.charAt(i++);

      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
        var num = parseArg();
        var den = parseArg();
        return '<span class="qtex-frac"><span class="qtex-num">' + num + '</span><span class="qtex-den">' + den + '</span></span>';
      }
      if (cmd === 'sqrt') {
        var rootIdx = '';
        if (src.charAt(i) === '[') {
          var close = src.indexOf(']', i);
          if (close !== -1) {
            rootIdx = '<sup>' + esc(src.slice(i + 1, close)) + '</sup>';
            i = close + 1;
          }
        }
        return '<span class="qtex-sqrt-wrap">' + rootIdx + '√<span class="qtex-sqrt">' + parseArg() + '</span></span>';
      }
      if (cmd === 'xrightarrow' || cmd === 'xleftarrow') {
        if (src.charAt(i) === '[') {
          var c2 = src.indexOf(']', i);
          if (c2 !== -1) i = c2 + 1;
        }
        var over = parseArg();
        var arrow = cmd === 'xrightarrow' ? '→' : '←';
        return '<span class="qtex-xarrow"><sup>' + over + '</sup>' + arrow + '</span>';
      }
      if (FUNC_NAMES[cmd]) {
        return '<span class="qtex-fn">' + cmd + '</span>';
      }
      if (cmd === 'text' || cmd === 'mathrm' || cmd === 'operatorname' || cmd === 'mathsf' || cmd === 'mathcal' || cmd === 'mathbb') {
        return '<span class="qtex-rm">' + parseArg() + '</span>';
      }
      if (cmd === 'mathbf' || cmd === 'boldsymbol' || cmd === 'bm') {
        return '<span class="qtex-bf">' + parseArg() + '</span>';
      }
      if (cmd === 'mathit') {
        return '<span class="qtex-it">' + parseArg() + '</span>';
      }
      if (cmd === 'hat' || cmd === 'vec' || cmd === 'bar' || cmd === 'overline' || cmd === 'tilde' || cmd === 'dot') {
        return '<span class="qtex-' + cmd + '">' + parseArg() + '</span>';
      }
      if (cmd === 'left' || cmd === 'right' || cmd === 'bigl' || cmd === 'bigr' ||
          cmd === 'Bigl' || cmd === 'Bigr' || cmd === 'big' || cmd === 'Big' ||
          cmd === 'bigg' || cmd === 'Bigg' || cmd === 'displaystyle' || cmd === 'limits' || cmd === 'nolimits') {
        if ((cmd === 'left' || cmd === 'right') && i < n && src.charAt(i) === '.') {
          i++;
        }
        return '';
      }
      if (cmd === 'label' || cmd === 'tag' || cmd === 'eqref' || cmd === 'ref') {
        parseArg();
        return '';
      }
      if (TEX_SYM[cmd]) return TEX_SYM[cmd];
      return '<span class="qtex-cmd">' + esc(cmd) + '</span>';
    }

    function parseSeq(endChar) {
      var out = '';
      while (i < n) {
        var c = src.charAt(i);
        if (endChar && c === endChar) break;
        if (c === '\\') {
          out += parseCommand();
        } else if (c === '{') {
          out += parseGroup();
        } else if (c === '_') {
          i++;
          out += '<sub>' + parseArg() + '</sub>';
        } else if (c === '^') {
          i++;
          out += '<sup>' + parseArg() + '</sup>';
        } else if (c === '&') {
          i++;
          out += ' ';
        } else if (c === '~') {
          i++;
          out += '&nbsp;';
        } else {
          i++;
          out += esc(c);
        }
      }
      return out;
    }

    return parseSeq(null);
  }

  function normalizeInlineDelims(s) {
    return String(s == null ? '' : s).replace(/\\\(([\s\S]*?)\\\)/g, function (_, inner) {
      return '$' + inner.trim() + '$';
    });
  }

  function splitInline(str) {
    var s = normalizeInlineDelims(str);
    var out = [];
    var i = 0;
    var buf = '';
    while (i < s.length) {
      var c = s.charAt(i);
      if (c === '\\' && s.charAt(i + 1) === '$') {
        buf += '$';
        i += 2;
        continue;
      }
      if (c === '$' && s.charAt(i + 1) !== '$') {
        var j = s.indexOf('$', i + 1);
        while (j > 0 && s.charAt(j - 1) === '\\') j = s.indexOf('$', j + 1);
        if (j > i + 1) {
          if (buf) { out.push({ t: 'text', v: buf }); buf = ''; }
          out.push({ t: 'math', v: cleanTex(s.slice(i + 1, j)) });
          i = j + 1;
          continue;
        }
      }
      buf += c;
      i++;
    }
    if (buf) out.push({ t: 'text', v: buf });
    return out;
  }

  function parse(text) {
    var src = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
    src = src.replace(/\\\[([\s\S]*?)\\\]/g, function (_, x) { return '\n$$' + x.trim() + '$$\n'; });
    src = src.replace(/\$\$([\s\S]*?)\$\$/g, function (_, x) { return '\n$$' + x.trim() + '$$\n'; });
    var lines = src.split('\n');
    var blocks = [];
    var listBuf = [];

    function flushList() {
      if (listBuf.length) {
        blocks.push({ t: 'list', items: listBuf.slice() });
        listBuf = [];
      }
    }

    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      if (!ln) { flushList(); continue; }
      var dm = ln.match(/^\$\$([\s\S]+)\$\$$/);
      if (dm) {
        flushList();
        var tex = cleanTex(dm[1]);
        if (tex) blocks.push({ t: 'math', tex: tex });
        continue;
      }
      if (/^#{2,4}\s+/.test(ln)) {
        flushList();
        blocks.push({ t: 'h', text: ln.replace(/^#{2,4}\s+/, '').trim() });
        continue;
      }
      if (/^[-*•·]\s+/.test(ln)) {
        listBuf.push(ln.replace(/^[-*•·]\s+/, '').trim());
        continue;
      }
      flushList();
      blocks.push({ t: 'p', text: ln });
    }
    flushList();
    return blocks;
  }

  function hasMathJax() {
    return typeof window !== 'undefined' &&
      window.MathJax &&
      typeof window.MathJax.typesetPromise === 'function';
  }

  function renderInlineHtml(str, preferMathJax) {
    var parts = splitInline(str);
    var useMjx = preferMathJax && hasMathJax();
    return parts.map(function (p) {
      if (p.t === 'text') return esc(p.v);
      if (useMjx) return '<span class="qm-mjx" data-tex="' + esc(p.v) + '">$' + esc(p.v) + '$</span>';
      return '<span class="qm-math" data-tex="' + esc(p.v) + '">' + texToHtml(p.v) + '</span>';
    }).join('');
  }

  function renderFormulaHtml(tex, preferMathJax) {
    var cleaned = cleanTex(tex);
    if (!cleaned) return '';
    if (preferMathJax && hasMathJax()) {
      return '<div class="qm-disp qm-mjx" data-tex="' + esc(cleaned) + '">$$' + esc(cleaned) + '$$</div>';
    }
    return '<div class="qm-disp qm-math-disp" data-tex="' + esc(cleaned) + '">' + texToHtml(cleaned) + '</div>';
  }

  function renderBlocksHtml(text, preferMathJax) {
    var blocks = parse(text);
    return blocks.map(function (b) {
      if (b.t === 'h') return '<h4>' + renderInlineHtml(b.text, preferMathJax) + '</h4>';
      if (b.t === 'math') return renderFormulaHtml(b.tex, preferMathJax);
      if (b.t === 'list') {
        return '<ul>' + b.items.map(function (it) {
          return '<li>' + renderInlineHtml(it, preferMathJax) + '</li>';
        }).join('') + '</ul>';
      }
      return '<p>' + renderInlineHtml(b.text, preferMathJax) + '</p>';
    }).join('');
  }

  function typeset(el) {
    if (!el || !hasMathJax()) return Promise.resolve();
    var nodes = el.querySelectorAll('.qm-mjx');
    if (!nodes.length) return Promise.resolve();
    return window.MathJax.typesetPromise([el]).catch(function () {
      // Fallback to built-in TeX->HTML renderer if MathJax fails
      Array.prototype.forEach.call(nodes, function (node) {
        var raw = node.getAttribute('data-tex') || '';
        if (raw) node.innerHTML = texToHtml(raw);
      });
    });
  }

  var api = {
    esc: esc,
    cleanTex: cleanTex,
    texToHtml: texToHtml,
    splitInline: splitInline,
    parse: parse,
    hasMathJax: hasMathJax,
    renderInlineHtml: renderInlineHtml,
    renderFormulaHtml: renderFormulaHtml,
    renderBlocksHtml: renderBlocksHtml,
    typeset: typeset
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.QMChunk = api;
})(typeof window !== 'undefined' ? window : globalThis);
