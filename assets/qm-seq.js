/* qm-seq.js — Single runtime source of module order (M1–M27) and chapter bindings.
   Auto-creates .qm-orbit-nav on module pages that don't render it statically. */
(function () {
  'use strict';

  var SEQ = [
    /* 第 1 章：量子力学的诞生 */
    { slug: '01-blackbody-radiation', mx: 'M1', chap: '01-birth', title: '黑体辐射与紫外灾难' },
    { slug: '02-photoelectric-effect', mx: 'M2', chap: '01-birth', title: '光电效应与密立根遏止电势' },
    { slug: '03-compton-scattering', mx: 'M3', chap: '01-birth', title: '康普顿散射与光子动量' },
    { slug: '04-bohr-debroglie', mx: 'M4', chap: '01-birth', title: '玻尔定态与德布罗意驻波' },
    /* 第 2 章：波函数与薛定谔方程 */
    { slug: '05-double-slit-whichway', mx: 'M5', chap: '02-wavefunction', title: '单电子双缝与路径探测' },
    { slug: '06-hilbert-superposition', mx: 'M6', chap: '02-wavefunction', title: '希尔伯特空间与态叠加' },
    { slug: '07-wavepacket-spreading', mx: 'M7', chap: '02-wavefunction', title: '自由高斯波包与色散扩散' },
    /* 第 3 章：一维定态问题 */
    { slug: '08-infinite-finite-well', mx: 'M8', chap: '03-1d', title: '无限深与有限深对称方势阱' },
    { slug: '09-barrier-tunneling', mx: 'M9', chap: '03-1d', title: '方势垒贯穿与共振透射' },
    { slug: '10-delta-potential', mx: 'M10', chap: '03-1d', title: '一维 δ 势与导数跃变' },
    { slug: '11-harmonic-oscillator', mx: 'M11', chap: '03-1d', title: '线性谐振子与相干态' },
    /* 第 4 章：力学量与算符 */
    { slug: '12-hermitian-commutator', mx: 'M12', chap: '04-operators', title: '厄米算符与对易关系' },
    { slug: '13-uncertainty-relation', mx: 'M13', chap: '04-operators', title: '一般不确定度关系与压缩态' },
    { slug: '14-ehrenfest-conservation', mx: 'M14', chap: '04-operators', title: '埃伦费斯特定理与守恒量' },
    /* 第 5 章：三维定态与中心力场 */
    { slug: '15-spherical-harmonics', mx: 'M15', chap: '05-central', title: '角动量量子化与球谐函数' },
    { slug: '16-hydrogen-orbitals-3d', mx: 'M16', chap: '05-central', title: '氢原子 3D 电子云与轨道切片' },
    { slug: '17-hydrogen-radial-well', mx: 'M17', chap: '05-central', title: '有效离心势、径向概率与球方势阱' },
    { slug: '18-hydrogen-spectrum-zeeman', mx: 'M18', chap: '05-central', title: '氢原子光谱与正常塞曼效应' },
    /* 第 6 章：表象理论 */
    { slug: '19-dirac-matrix-basis', mx: 'M19', chap: '06-representation', title: '狄拉克符号与幺正表象变换' },
    { slug: '20-position-momentum-rep', mx: 'M20', chap: '06-representation', title: '坐标表象与动量表象对偶' },
    { slug: '21-schrodinger-heisenberg', mx: 'M21', chap: '06-representation', title: '薛定谔绘景与海森堡绘景' },
    /* 第 7 章：定态问题的常用近似方法 */
    { slug: '22-two-level-avoided', mx: 'M22', chap: '07-perturbation', title: '两能级微扰与避免交叉' },
    { slug: '23-nondegenerate-stark-osc', mx: 'M23', chap: '07-perturbation', title: '外电场谐振子与基态二级修正' },
    { slug: '24-hydrogen-stark-degenerate', mx: 'M24', chap: '07-perturbation', title: '简并微扰与氢原子斯塔克效应' },
    /* 第 8 章：电子自旋与角动量耦合 */
    { slug: '25-stern-gerlach-bloch', mx: 'M25', chap: '08-spin', title: '斯特恩–盖拉赫与 Bloch 球' },
    { slug: '26-spin-orbit-cg', mx: 'M26', chap: '08-spin', title: '角动量耦合与 Clebsch–Gordan 系数' },
    { slug: '27-anomalous-zeeman', mx: 'M27', chap: '08-spin', title: '电子自旋磁矩与反常塞曼效应' }
  ];

  function currentSlug() {
    var parts = (location.pathname || '').split('/');
    for (var i = parts.length - 1; i >= 0; i--) {
      if (parts[i] && parts[i] !== 'index.html') return parts[i];
    }
    return '';
  }

  function hrefOf(entry) {
    return '../' + entry.slug + '/index.html';
  }

  function setLink(nav, key, href, text) {
    if (!nav) return;
    var a = nav.querySelector('[data-qm-nav="' + key + '"]');
    if (!a) return;
    if (href !== null) { a.setAttribute('href', href); a.style.display = ''; }
    if (text !== null) a.textContent = text;
  }

  function ensureOrbitNav() {
    var nav = document.querySelector('.qm-orbit-nav');
    if (nav) return nav;
    nav = document.createElement('nav');
    nav.className = 'qm-orbit-nav qm-orbit-nav--auto';
    nav.setAttribute('aria-label', '量子实验室导航');
    nav.innerHTML =
      '<a href="../../index.html" data-qm-nav="home">\u2726 星图</a>' +
      '<a href="#" data-qm-nav="prev">\u2039 上一实验</a>' +
      '<a href="#" data-qm-nav="next">下一实验 \u203a</a>' +
      '<a href="#" data-qm-nav="book">本章书稿</a>' +
      '<a href="../../index.html" data-qm-nav="exit">返回本章</a>' +
      '<a href="#" data-qm-nav="ask">问量子</a>';
    document.body.appendChild(nav);
    return nav;
  }

  function init() {
    var slug = currentSlug();
    var idx = -1;
    for (var i = 0; i < SEQ.length; i++) {
      if (SEQ[i].slug === slug) { idx = i; break; }
    }
    if (idx < 0) return;
    var cur = SEQ[idx];
    var prev = idx > 0 ? SEQ[idx - 1] : null;
    var next = idx < SEQ.length - 1 ? SEQ[idx + 1] : null;

    var nav = ensureOrbitNav();
    setLink(nav, 'prev', prev ? hrefOf(prev) : null, prev ? '\u2039 ' + prev.mx : null);
    if (!prev) {
      var pa = nav.querySelector('[data-qm-nav="prev"]');
      if (pa) pa.style.display = 'none';
    }
    if (next) {
      setLink(nav, 'next', hrefOf(next), next.mx + ' \u203a');
    } else {
      setLink(nav, 'next', '../../neural/index.html', '星云 \u203a');
    }
    setLink(nav, 'book', '../../chapters/' + cur.chap + '/manuscripts/book.html', '本章书稿');
    setLink(nav, 'exit', '../../chapters/' + cur.chap + '/index.html?ret=' + encodeURIComponent(cur.mx), '返回本章');

    var ask = nav.querySelector('[data-qm-nav="ask"]');
    if (ask) {
      ask.setAttribute('href', '#');
      ask.onclick = function (e) {
        e.preventDefault();
        if (window.QM_AI && typeof window.QM_AI.open === 'function') {
          window.QM_AI.open({ module: cur.mx, chapter: cur.chap });
        } else {
          window.location.href = '../../neural/index.html?focus=' + encodeURIComponent(cur.mx);
        }
      };
    }

    document.body.setAttribute('data-qm-mx', cur.mx);
    document.body.setAttribute('data-qm-chap', cur.chap);
    try {
      localStorage.setItem('qm-neural-selected', JSON.stringify({
        chap: cur.chap, mx: cur.mx, slug: cur.slug, at: Date.now()
      }));
    } catch (e) {}
  }

  window.QM_SEQ = { refresh: init, list: SEQ };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
