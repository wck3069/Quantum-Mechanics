/* manuscript-nav.js — Semantic TOC scrollspy, responsive drawer, in-chapter search,
   font-size toggle, reading progress bar, and print helper for Quantum Mechanics book pages.
   Modeled on Theoretical-Mechanics manuscript-nav.js with zero external dependencies. */
(function () {
  'use strict';

  var toc = document.getElementById('ms-toc');
  var body = document.getElementById('msBody');
  var progressBar = document.getElementById('msProgressBar');
  var searchInput = document.getElementById('msSearch');
  var searchStat = document.getElementById('msSearchStat');
  var sizeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-ms-size]'));
  var printBtn = document.getElementById('msPrintBtn');

  /* ---------- 1. Responsive TOC details behavior (always open on desktop) ---------- */
  if (toc) {
    var details = toc.querySelector('details');
    var summary = details ? details.querySelector('summary') : null;
    function isNarrow() { return window.innerWidth <= 960; }

    function syncDetails() {
      if (!details) return;
      if (isNarrow()) details.removeAttribute('open');
      else details.setAttribute('open', '');
    }
    syncDetails();
    window.addEventListener('resize', syncDetails);

    if (summary) {
      summary.addEventListener('click', function (e) {
        if (!isNarrow()) e.preventDefault();
      });
    }

    Array.prototype.forEach.call(toc.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () {
        if (isNarrow() && details) details.removeAttribute('open');
      });
    });
  }

  /* ---------- 2. Dynamic header measurement + scrollspy with keepInView ---------- */
  var header = document.querySelector('.ms-header');
  var headerH = 60;
  function measureHeader() {
    if (!header) return;
    var h = header.getBoundingClientRect().height;
    if (h > 0) {
      headerH = h;
      document.documentElement.style.setProperty('--header-h', Math.round(h) + 'px');
    }
  }
  measureHeader();

  var targets = [];
  if (toc) {
    Array.prototype.forEach.call(toc.querySelectorAll("a[href^='#']"), function (a) {
      var id = a.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      if (el) targets.push({ link: a, el: el });
    });
  }

  function keepInView(a) {
    if (!toc || !(toc.scrollHeight > toc.clientHeight)) return;
    var lr = a.getBoundingClientRect();
    var tr = toc.getBoundingClientRect();
    if (lr.top < tr.top + 8) toc.scrollTop -= (tr.top + 8) - lr.top;
    else if (lr.bottom > tr.bottom - 8) toc.scrollTop += lr.bottom - (tr.bottom - 8);
  }

  var currentLink = null;
  function spy() {
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (targets.length) {
      var probe = scrollY + headerH + 28;
      var cur = null;
      for (var i = 0; i < targets.length; i++) {
        var absTop = targets[i].el.getBoundingClientRect().top + scrollY;
        if (absTop <= probe) cur = targets[i];
        else break;
      }
      var nextLink = cur ? cur.link : targets[0].link;
      if (nextLink !== currentLink) {
        if (currentLink) {
          currentLink.classList.remove('active');
          currentLink.removeAttribute('aria-current');
        }
        currentLink = nextLink;
        if (currentLink) {
          currentLink.classList.add('active');
          currentLink.setAttribute('aria-current', 'true');
          keepInView(currentLink);
        }
      }
    }

    if (progressBar) {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docH > 0 ? Math.max(0, Math.min(1, scrollY / docH)) : 0;
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
  }

  var raf = null;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      spy();
    });
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measureHeader);
  window.addEventListener('resize', schedule);
  spy();

  /* ---------- 3. Font size preference ---------- */
  function setSize(sz) {
    if (body) body.classList.toggle('font-lg', sz === 'lg');
    sizeBtns.forEach(function (b) {
      var on = b.getAttribute('data-ms-size') === sz;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { localStorage.setItem('qm_doc_size', sz); } catch (e) {}
    schedule();
  }
  sizeBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      setSize(b.getAttribute('data-ms-size'));
    });
  });
  try {
    if (localStorage.getItem('qm_doc_size') === 'lg') setSize('lg');
  } catch (e) {}

  /* ---------- 4. In-chapter keyword filter ---------- */
  if (searchInput && body) {
    var secs = Array.prototype.slice.call(body.querySelectorAll('.ms-sec'));
    var hits = [];
    var hitCursor = -1;

    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim().toLowerCase();
      hits = [];
      hitCursor = -1;
      secs.forEach(function (sec) {
        if (!q) {
          sec.classList.remove('ms-dim');
          return;
        }
        var ok = (sec.textContent || '').toLowerCase().indexOf(q) !== -1;
        sec.classList.toggle('ms-dim', !ok);
        if (ok) hits.push(sec);
      });
      if (searchStat) {
        if (!q) searchStat.textContent = '';
        else if (hits.length) searchStat.textContent = '本章命中 ' + hits.length + ' / ' + secs.length + ' 节（按回车跳转）';
        else searchStat.textContent = '本章未找到匹配内容';
      }
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && hits.length) {
        e.preventDefault();
        hitCursor = (hitCursor + 1) % hits.length;
        hits[hitCursor].scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  /* ---------- 5. Print chapter ---------- */
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }
})();
