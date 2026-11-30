/* ============================================================
   PREMIUM-слой: движение, подписи, навигация. Структуру не меняет.
   ============================================================ */
(function () {
  'use strict';

  var reduce = false;
  try {
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  /* ---------- фактура бумаги ---------- */
  if (!reduce && !document.querySelector('.grain')) {
    var grain = document.createElement('div');
    grain.className = 'grain';
    grain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(grain);
  }

  /* ---------- подписи в галерее ---------- */
  var items = document.querySelectorAll('.gal .g-item');
  Array.prototype.forEach.call(items, function (fig, i) {
    if (fig.querySelector('.g-cap')) return;
    var n = i + 1;
    var cap = document.createElement('span');
    cap.className = 'g-cap';
    cap.innerHTML = '<b>Работа ' + (n < 10 ? '0' + n : n) + '</b><i>Открыть</i>';
    fig.appendChild(cap);
  });

  /* ---------- уголки на главном фото ---------- */
  var heroFig = document.querySelector('.hero-figure');
  if (heroFig) {
    var box = document.createElement('span');
    box.className = 'hero-corners';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<span class="tl"></span><span class="tr"></span><span class="bl"></span><span class="br"></span>';
    heroFig.appendChild(box);
  }

  /* ---------- лёгкий наклон фото за курсором ---------- */
  var fine = false;
  try {
    fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  } catch (e) {}

  if (heroFig && fine && !reduce) {
    var rect = null;
    var base = 'perspective(1100px)';
    heroFig.style.transition = 'transform .7s cubic-bezier(.16,.84,.28,1)';

    heroFig.addEventListener('pointerenter', function () {
      rect = heroFig.getBoundingClientRect();
      heroFig.style.transition = 'transform .25s ease-out';
    });
    heroFig.addEventListener('pointermove', function (e) {
      if (!rect) rect = heroFig.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      heroFig.style.transform = base +
        ' rotateY(' + (x * 4.2).toFixed(2) + 'deg)' +
        ' rotateX(' + (-y * 3.2).toFixed(2) + 'deg) translateZ(0)';
    });
    heroFig.addEventListener('pointerleave', function () {
      rect = null;
      heroFig.style.transition = 'transform .8s cubic-bezier(.16,.84,.28,1)';
      heroFig.style.transform = base;
    });
  }

  /* ---------- счётчик разделов ---------- */
  var marks = Array.prototype.slice.call(document.querySelectorAll('.kicker .num'));
  if (marks.length) {
    var pad = function (v) { return v < 10 ? '0' + v : String(v); };
    var counter = document.createElement('div');
    counter.className = 'sec-count';
    counter.setAttribute('aria-hidden', 'true');
    counter.innerHTML = '<b>01</b><i></i><span>' + pad(marks.length) + '</span>';
    document.body.appendChild(counter);

    var curEl = counter.querySelector('b');
    var repaint = function () {
      var current = 0;
      for (var i = 0; i < marks.length; i++) {
        if (marks[i].getBoundingClientRect().top < window.innerHeight * 0.55) current = i;
      }
      curEl.textContent = pad(current + 1);
    };
    window.addEventListener('scroll', repaint, { passive: true });
    window.addEventListener('resize', repaint);
    repaint();
  }

  /* ---------- подсветка активного пункта меню ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var targets = links.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  });

  if (links.length) {
    var spy = function () {
      var current = -1;
      for (var i = 0; i < targets.length; i++) {
        var t = targets[i];
        if (!t) continue;
        if (t.getBoundingClientRect().top <= window.innerHeight * 0.35) current = i;
      }
      links.forEach(function (a, i) { a.classList.toggle('on', i === current); });
    };
    window.addEventListener('scroll', spy, { passive: true });
    window.addEventListener('resize', spy);
    spy();
  }

  /* ---------- заставка: логотип ---------- */
  var introMark = document.querySelector('.intro-mark');
  if (introMark) {
    var logo = document.createElement('img');
    logo.className = 'intro-logo';
    logo.src = 'assets/logo.png';
    logo.alt = '';
    introMark.parentNode.insertBefore(logo, introMark);
    introMark.style.display = 'none';
  }

  /* ---------- отзывы: пять звёзд ---------- */
  var STAR = 'M12 2.2l2.86 5.98 6.6.92-4.79 4.6 1.15 6.5L12 17.14 6.18 20.2l1.15-6.5L2.54 9.1l6.6-.92z';
  var quotes = document.querySelectorAll('blockquote.rev');

  if (quotes.length) {
    var defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    defs.setAttribute('aria-hidden', 'true');
    defs.setAttribute('width', '0');
    defs.setAttribute('height', '0');
    defs.style.position = 'absolute';
    defs.style.overflow = 'hidden';
    defs.innerHTML =
      '<defs><linearGradient id="revStarGold" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#dcbd85"/>' +
      '<stop offset="45%" stop-color="#b8914f"/>' +
      '<stop offset="100%" stop-color="#84602f"/>' +
      '</linearGradient></defs>';
    document.body.insertBefore(defs, document.body.firstChild);

    Array.prototype.forEach.call(quotes, function (rev) {
      if (rev.querySelector('.rev-stars')) return;
      var row = document.createElement('span');
      row.className = 'rev-stars';
      row.setAttribute('role', 'img');
      row.setAttribute('aria-label', 'Оценка 5 из 5');
      var html = '';
      for (var i = 0; i < 5; i++) {
        html += '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR + '"/></svg>';
      }
      row.innerHTML = html;
      rev.insertBefore(row, rev.firstChild);
    });
  }
})();
