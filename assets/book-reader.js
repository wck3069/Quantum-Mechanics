/* book-reader.js — Unified full-course lecture book reader.
   Features: progressive MathJax typesetting, full-book tree TOC scrollspy,
   chapter scope filter, full-book search with next/prev jump, reading progress
   bar, localStorage bookmark resume, font size toggle, and print support.
   Zero external dependencies; works offline over HTTP and file://. */
(function () {
  'use strict';

  var article = document.getElementById('bookArticle');
  if (!article) return;

  var chapters = Array.prototype.slice.call(article.querySelectorAll('.book-chapter'));
  var lectures = Array.prototype.slice.call(article.querySelectorAll('.book-lec'));
  var secs = Array.prototype.slice.call(article.querySelectorAll('.doc-sec'));
  var treeNodes = Array.prototype.slice.call(document.querySelectorAll('.book-ch-node'));
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.book-ch-list a'));
  var scopeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-book-scope]'));
  var sizeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-doc-size]'));
  var progressBar = document.getElementById('bookProgressBar');
  var searchInput = document.getElementById('bookSearch');
  var searchStat = document.getElementById('bookSearchStat');
  var searchNav = document.getElementById('bookSearchNav');
  var hitPrevBtn = document.getElementById('bookHitPrev');
  var hitNextBtn = document.getElementById('bookHitNext');
  var hitIdxEl = document.getElementById('bookHitIdx');
  var printBtn = document.getElementById('bookPrintBtn');
  var expandBtn = document.getElementById('bookToggleTree');
  var resumeBtn = document.getElementById('bookResume');
  var resumeTitle = document.getElementById('bookResumeTitle');
  var mobileToggle = document.getElementById('bookMobileToggle');
  var mobileLabel = document.getElementById('bookMobileLabel');
  var asideEl = document.getElementById('bookAside');

  /* ---------- 1. Progressive MathJax typesetting ---------- */
  var typesetDone = new WeakSet();
  var mjReady = false;
  var typesetChain = Promise.resolve();

  function queueTypeset(el) {
    if (!el || typesetDone.has(el) || !mjReady) return Promise.resolve();
    typesetDone.add(el);
    typesetChain = typesetChain.then(function () {
      if (window.MathJax && window.MathJax.typesetPromise) {
        return window.MathJax.typesetPromise([el]).catch(function () {});
      }
    });
    return typesetChain;
  }

  function typesetAllNow() {
    var pending = lectures.filter(function (el) { return !typesetDone.has(el); });
    if (!pending.length || !mjReady) return Promise.resolve();
    pending.forEach(function (el) { typesetDone.add(el); });
    typesetChain = typesetChain.then(function () {
      if (window.MathJax && window.MathJax.typesetPromise) {
        return window.MathJax.typesetPromise(pending).catch(function () {});
      }
    });
    return typesetChain;
  }

  function startProgressiveMathJax() {
    mjReady = true;
    /* Priority 1: target hash lecture if present */
    var hashId = (window.location.hash || '').replace(/^#/, '');
    if (hashId) {
      var targetEl = document.getElementById(hashId);
      if (targetEl) {
        var hostLec = targetEl.closest ? targetEl.closest('.book-lec') : null;
        if (hostLec) queueTypeset(hostLec);
        else {
          var firstInCh = targetEl.querySelector ? targetEl.querySelector('.book-lec') : null;
          if (firstInCh) queueTypeset(firstInCh);
        }
      }
    }
    /* Priority 2: first two lectures */
    if (lectures[0]) queueTypeset(lectures[0]);
    if (lectures[1]) queueTypeset(lectures[1]);

    /* Priority 3: observe viewport approach */
    if ('IntersectionObserver' in window) {
      var mjObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            queueTypeset(entry.target);
            mjObs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '900px 0px' });
      lectures.forEach(function (lec) {
        if (!typesetDone.has(lec)) mjObs.observe(lec);
      });
    }

    /* Priority 4: gentle idle background pass */
    var idx = 0;
    function stepIdle() {
      while (idx < lectures.length && typesetDone.has(lectures[idx])) idx++;
      if (idx >= lectures.length) return;
      var el = lectures[idx++];
      queueTypeset(el).then(function () {
        setTimeout(stepIdle, 90);
      });
    }
    setTimeout(stepIdle, 350);
  }

  function waitForMathJax() {
    if (window.MathJax && window.MathJax.startup && window.MathJax.startup.promise) {
      window.MathJax.startup.promise.then(startProgressiveMathJax);
    } else {
      setTimeout(waitForMathJax, 60);
    }
  }
  waitForMathJax();

  /* ---------- 2. Font size preference ---------- */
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
    if (localStorage.getItem('qm_doc_size') === 'lg') setSize('lg');
  } catch (e) {}

  /* ---------- 3. Chapter scope filter (Full Book vs Single Chapter) ---------- */
  var activeScope = 'all';

  function setScope(scope, scrollToTop) {
    activeScope = scope;
    scopeBtns.forEach(function (b) {
      var on = b.getAttribute('data-book-scope') === scope;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    chapters.forEach(function (ch) {
      var show = scope === 'all' || ch.getAttribute('data-chapter') === scope;
      ch.classList.toggle('is-filtered-out', !show);
      if (show && scope !== 'all') {
        var chLecs = ch.querySelectorAll('.book-lec');
        for (var i = 0; i < chLecs.length; i++) queueTypeset(chLecs[i]);
      }
    });
    treeNodes.forEach(function (node) {
      var chId = node.getAttribute('data-chapter');
      if (scope !== 'all') {
        node.open = (chId === scope);
      }
    });
    updateProgress();
    if (scrollToTop && scope !== 'all') {
      var targetCh = article.querySelector('.book-chapter[data-chapter="' + scope + '"]');
      if (targetCh) targetCh.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  scopeBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      setScope(b.getAttribute('data-book-scope'), true);
    });
  });

  /* ---------- 4. Expand / collapse all TOC chapters ---------- */
  var allExpanded = false;
  if (expandBtn) {
    expandBtn.addEventListener('click', function () {
      allExpanded = !allExpanded;
      treeNodes.forEach(function (n) { n.open = allExpanded; });
      expandBtn.textContent = allExpanded ? '收起目录' : '展开全部目录';
    });
  }

  /* ---------- 5. Print entire book ---------- */
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      if (activeScope !== 'all') setScope('all', false);
      printBtn.textContent = '准备排版…';
      typesetAllNow().then(function () {
        printBtn.textContent = '打印 / PDF';
        window.print();
      });
    });
  }
  window.addEventListener('beforeprint', function () {
    typesetAllNow();
  });

  /* ---------- 6. Mobile TOC drawer ---------- */
  if (mobileToggle && asideEl) {
    mobileToggle.addEventListener('click', function () {
      var open = asideEl.classList.toggle('is-open');
      mobileToggle.textContent = open ? '收起目录' : '全书目录 / 搜索';
      mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- 7. TOC clicks & hash navigation ---------- */
  tocLinks.forEach(function (a) {
    a.addEventListener('click', function () {
      var id = (a.getAttribute('href') || '').replace(/^#/, '');
      var sec = document.getElementById(id);
      if (sec) {
        var chEl = sec.closest ? sec.closest('.book-chapter') : null;
        if (chEl && chEl.classList.contains('is-filtered-out')) {
          setScope('all', false);
        }
        var lecEl = sec.closest ? sec.closest('.book-lec') : null;
        if (lecEl) queueTypeset(lecEl);
      }
      if (asideEl && asideEl.classList.contains('is-open')) {
        asideEl.classList.remove('is-open');
        if (mobileToggle) {
          mobileToggle.textContent = '全书目录 / 搜索';
          mobileToggle.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });

  /* ---------- 8. Full-book search with hit jumping ---------- */
  var searchHits = [];
  var currentHit = -1;

  function focusHit(idx) {
    searchHits.forEach(function (s) { s.classList.remove('book-sec-hit'); });
    if (!searchHits.length) return;
    currentHit = ((idx % searchHits.length) + searchHits.length) % searchHits.length;
    var sec = searchHits[currentHit];
    var chEl = sec.closest ? sec.closest('.book-chapter') : null;
    if (chEl && chEl.classList.contains('is-filtered-out')) setScope('all', false);
    var lecEl = sec.closest ? sec.closest('.book-lec') : null;
    if (lecEl) queueTypeset(lecEl);
    sec.classList.add('book-sec-hit');
    sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (hitIdxEl) hitIdxEl.textContent = (currentHit + 1) + ' / ' + searchHits.length;
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim().toLowerCase();
      searchHits = [];
      currentHit = -1;
      var hitChapters = {};
      secs.forEach(function (sec) {
        sec.classList.remove('book-sec-hit');
        if (!q) {
          sec.classList.remove('doc-dim');
          return;
        }
        var txt = (sec.textContent || '').toLowerCase();
        var matched = txt.indexOf(q) !== -1;
        sec.classList.toggle('doc-dim', !matched);
        if (matched) {
          searchHits.push(sec);
          var chEl = sec.closest ? sec.closest('.book-chapter') : null;
          if (chEl) hitChapters[chEl.getAttribute('data-chapter')] = true;
        }
      });

      if (!q) {
        if (searchStat) searchStat.textContent = '';
        if (searchNav) searchNav.classList.remove('show');
        return;
      }

      if (searchHits.length) {
        if (activeScope !== 'all') setScope('all', false);
        var chCount = Object.keys(hitChapters).length;
        if (searchStat) {
          searchStat.textContent = '全书命中 ' + searchHits.length + ' 节（分布于 ' + chCount + ' 章）';
        }
        if (searchNav) searchNav.classList.add('show');
        if (hitIdxEl) hitIdxEl.textContent = '0 / ' + searchHits.length;
      } else {
        if (searchStat) searchStat.textContent = '全书未找到匹配内容';
        if (searchNav) searchNav.classList.remove('show');
      }
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && searchHits.length) {
        e.preventDefault();
        focusHit(currentHit + 1);
      }
    });
  }

  if (hitPrevBtn) hitPrevBtn.addEventListener('click', function () { focusHit(currentHit - 1); });
  if (hitNextBtn) hitNextBtn.addEventListener('click', function () { focusHit(currentHit + 1); });

  /* ---------- 9. Scrollspy + Reading Progress + Bookmark Persistence ---------- */
  var linkMap = {};
  tocLinks.forEach(function (a) {
    var id = (a.getAttribute('href') || '').replace(/^#/, '');
    if (id) linkMap[id] = a;
  });

  var saveTimer = null;
  function saveBookmark(secId, label) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        localStorage.setItem('qm_book_bookmark', JSON.stringify({ id: secId, label: label }));
      } catch (e) {}
    }, 600);
  }

  /* Restore bookmark notice on initial visit if no hash was provided */
  try {
    var rawBm = localStorage.getItem('qm_book_bookmark');
    if (rawBm && !window.location.hash && resumeBtn && resumeTitle) {
      var bm = JSON.parse(rawBm);
      if (bm && bm.id && document.getElementById(bm.id)) {
        resumeTitle.textContent = bm.label || bm.id;
        resumeBtn.classList.add('show');
        resumeBtn.addEventListener('click', function () {
          var el = document.getElementById(bm.id);
          if (el) {
            if (activeScope !== 'all') setScope('all', false);
            var lecEl = el.closest ? el.closest('.book-lec') : null;
            if (lecEl) queueTypeset(lecEl);
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          resumeBtn.classList.remove('show');
        });
      }
    }
  } catch (e) {}

  function setActiveSection(sec) {
    if (!sec || !sec.id) return;
    tocLinks.forEach(function (a) { a.classList.remove('active'); });
    var link = linkMap[sec.id];
    if (link) {
      link.classList.add('active');
      var node = link.closest ? link.closest('.book-ch-node') : null;
      if (node) {
        treeNodes.forEach(function (n) { n.classList.remove('active-ch'); });
        node.classList.add('active-ch');
        if (!allExpanded) {
          treeNodes.forEach(function (n) { if (n !== node) n.open = false; });
        }
        node.open = true;
      }
    }
    var h2 = sec.querySelector('h2');
    var chEl = sec.closest ? sec.closest('.book-chapter') : null;
    var chName = chEl ? (chEl.getAttribute('data-title') || '') : '';
    var titleText = (chName ? chName + ' · ' : '') + (h2 ? h2.textContent.trim() : '');
    if (mobileLabel && titleText) mobileLabel.textContent = titleText;
    if (window.scrollY > 260) saveBookmark(sec.id, titleText);
  }

  if (secs.length && 'IntersectionObserver' in window) {
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveSection(entry.target);
        }
      });
    }, { rootMargin: '-14% 0px -74% 0px', threshold: 0 });
    secs.forEach(function (s) { if (s.id) spyObs.observe(s); });
  }

  var ticking = false;
  function updateProgress() {
    if (!progressBar) return;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docH > 0 ? Math.max(0, Math.min(1, window.scrollY / docH)) : 0;
    progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () {
        updateProgress();
        ticking = false;
      });
    }
  }, { passive: true });
  updateProgress();
})();
