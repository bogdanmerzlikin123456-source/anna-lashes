/* Бежевая версия — премиальные детали */
(function () {
  'use strict';

  /* ---------- интро-заставка ---------- */
  var intro = document.getElementById('intro');
  if (intro) {
    var seen = false;
    try { seen = sessionStorage.getItem('annaIntro') === '1'; } catch (e) {}
    if (seen) {
      intro.parentNode.removeChild(intro);
    } else {
      try { sessionStorage.setItem('annaIntro', '1'); } catch (e) {}
      var hideIntro = function () {
        intro.classList.add('hide');
        setTimeout(function () {
          if (intro.parentNode) intro.parentNode.removeChild(intro);
        }, 900);
      };
      if (document.readyState === 'complete') {
        setTimeout(hideIntro, 420);
      } else {
        window.addEventListener('load', function () { setTimeout(hideIntro, 420); });
      }
      setTimeout(function () { if (intro.parentNode) hideIntro(); }, 1800);
    }
  }

  /* ---------- полоса прогресса ---------- */
  var bar = document.getElementById('progressBar');
  var onScrollBar = function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? window.scrollY / h : 0;
    if (bar) bar.style.width = Math.min(100, Math.max(0, p * 100)) + '%';
  };
  window.addEventListener('scroll', onScrollBar, { passive: true });
  window.addEventListener('resize', onScrollBar);
  onScrollBar();

  /* ---------- счётчики ---------- */
  var nums = document.querySelectorAll('[data-num]');
  var animate = function (el) {
    var target = parseFloat(el.getAttribute('data-num')) || 0;
    var plus = el.getAttribute('data-plus');
    var dur = 900, start = null;
    var step = function (ts) {
      if (!start) start = ts;
      var k = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased) + (plus ? '+' : '');
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ---------- лёгкий параллакс фото в герое ---------- */
  var heroImg = document.querySelector('.hero-figure img');
  if (heroImg && window.matchMedia('(min-width: 821px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var raf = null;
    var move = function () {
      raf = null;
      var y = Math.min(46, window.scrollY * 0.055);
      heroImg.style.transform = 'translate3d(0,' + y + 'px,0) scale(1.06)';
    };
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(move);
    }, { passive: true });
  }

  /* ---------- пауза бегущей строки ---------- */
  var mq = document.querySelector('.marquee');
  var track = document.querySelector('.marquee-track');
  if (mq && track) {
    mq.addEventListener('mouseenter', function () { track.style.animationPlayState = 'paused'; });
    mq.addEventListener('mouseleave', function () { track.style.animationPlayState = 'running'; });
  }
})();
