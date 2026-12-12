/* lecture-reader.js — interactive helpers for web lecture editions & scanned test keys.
   Zero external dependencies, no network requests, works over HTTP and file://. */
(function () {
  'use strict';

  /* ---------- 1. Lecture article reader (TOC scrollspy, search, font size) ---------- */
  var article = document.getElementById('docArticle');
  if (article) {
    var secs = Array.prototype.slice.call(article.querySelectorAll('.doc-sec'));
    var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.doc-toc a'));
    var searchInput = document.getElementById('docSearch');
    var searchStat = document.getElementById('docSearchStat');
    var sizeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-doc-size]'));

    function setSize(sz) {
      article.classList.toggle('font-lg', sz === 'lg');
      sizeBtns.forEach(function (b) {
        var active = b.getAttribute('data-doc-size') === sz;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      try { localStorage.setItem('qm_doc_size', sz); } catch (e) {}
    }

    sizeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        setSize(b.getAttribute('data-doc-size'));
      });
    });

    try {
      var saved = localStorage.getItem('qm_doc_size');
      if (saved === 'lg') setSize('lg');
    } catch (e) {}

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        var q = searchInput.value.trim().toLowerCase();
        var hitCount = 0;
        var firstHit = null;
        secs.forEach(function (sec) {
          if (!q) {
            sec.classList.remove('doc-dim');
            return;
          }
          var txt = (sec.textContent || '').toLowerCase();
          var matched = txt.indexOf(q) !== -1;
          sec.classList.toggle('doc-dim', !matched);
          if (matched) {
            hitCount++;
            if (!firstHit) firstHit = sec;
          }
        });
        if (searchStat) {
          if (!q) {
            searchStat.textContent = '';
          } else if (hitCount > 0) {
            searchStat.textContent = '命中 ' + hitCount + ' / ' + secs.length + ' 节';
          } else {
            searchStat.textContent = '本讲未找到匹配内容';
          }
        }
      });
    }

    if (tocLinks.length && secs.length && 'IntersectionObserver' in window) {
      var map = {};
      tocLinks.forEach(function (a) {
        var id = (a.getAttribute('href') || '').replace(/^#/, '');
        if (id) map[id] = a;
      });
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            tocLinks.forEach(function (a) { a.classList.remove('active'); });
            if (map[id]) map[id].classList.add('active');
          }
        });
      }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
      secs.forEach(function (s) { if (s.id) obs.observe(s); });
    }
  }

  /* ---------- 2. Scanned answer sheet web viewer (stage tests 1-3) ---------- */
  var scanStage = document.getElementById('scanStage');
  if (scanStage) {
    var sheets = Array.prototype.slice.call(scanStage.querySelectorAll('.scan-sheet'));
    var total = sheets.length;
    var mode = 'all'; /* 'all' | 'single' */
    var current = 1;
    var infoEl = document.getElementById('scanInfo');
    var prevBtn = document.getElementById('scanPrev');
    var nextBtn = document.getElementById('scanNext');
    var jumpBtns = Array.prototype.slice.call(document.querySelectorAll('[data-scan-page]'));
    var viewBtns = Array.prototype.slice.call(document.querySelectorAll('[data-scan-view]'));
    var toneBtns = Array.prototype.slice.call(document.querySelectorAll('[data-scan-tone]'));
    var zoomBtn = document.getElementById('scanZoom');

    function renderScan() {
      sheets.forEach(function (sh, idx) {
        var p = idx + 1;
        sh.classList.toggle('is-hidden', mode === 'single' && p !== current);
      });
      jumpBtns.forEach(function (b) {
        var p = parseInt(b.getAttribute('data-scan-page'), 10);
        b.classList.toggle('active', p === current);
      });
      if (infoEl) {
        infoEl.textContent = mode === 'single'
          ? '第 ' + current + ' / ' + total + ' 页（逐页模式）'
          : '共 ' + total + ' 页（连续阅览 · 当前定位第 ' + current + ' 页）';
      }
      if (prevBtn) prevBtn.disabled = current <= 1;
      if (nextBtn) nextBtn.disabled = current >= total;
    }

    function goPage(p, doScroll) {
      current = Math.max(1, Math.min(total, p));
      renderScan();
      if (doScroll && sheets[current - 1]) {
        sheets[current - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    viewBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-scan-view');
        viewBtns.forEach(function (x) { x.classList.toggle('active', x === b); });
        renderScan();
      });
    });

    toneBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var tone = b.getAttribute('data-scan-tone');
        toneBtns.forEach(function (x) { x.classList.toggle('active', x === b); });
        scanStage.classList.remove('tone-soft', 'tone-dark');
        if (tone === 'soft') scanStage.classList.add('tone-soft');
        if (tone === 'dark') scanStage.classList.add('tone-dark');
      });
    });

    if (zoomBtn) {
      zoomBtn.addEventListener('click', function () {
        var z = scanStage.classList.toggle('zoomed');
        zoomBtn.textContent = z ? '恢复适宽' : '放大阅览';
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goPage(current - 1, mode === 'all'); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goPage(current + 1, mode === 'all'); });

    jumpBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        goPage(parseInt(b.getAttribute('data-scan-page'), 10), mode === 'all');
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') goPage(current - 1, mode === 'all');
      if (e.key === 'ArrowRight') goPage(current + 1, mode === 'all');
    });

    renderScan();
  }
})();
