(function () {
  'use strict';

  var VK_CHAT = 'https://vk.com/write-236104684';

  /* ---------- шапка: фон при скролле ---------- */
  var hdr = document.getElementById('hdr');
  var onScroll = function () {
    if (window.scrollY > 40) hdr.classList.add('on');
    else hdr.classList.remove('on');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- мобильное меню ---------- */
  var burger = document.getElementById('burger');
  var mnav = document.getElementById('mnav');
  burger.addEventListener('click', function () {
    mnav.classList.toggle('open');
  });
  mnav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') mnav.classList.remove('open');
  });

  /* ---------- появление блоков ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- лайтбокс ---------- */
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbImg');
  var lbClose = document.getElementById('lbClose');

  function openLb(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lb.classList.remove('open');
    lbImg.src = '';
    document.body.style.overflow = '';
  }

  document.addEventListener('click', function (e) {
    var fig = e.target.closest('.g-item, .color-card, .room');
    if (fig) {
      var img = fig.querySelector('img');
      if (img) { openLb(img.src, img.alt); e.preventDefault(); }
    }
  });
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  /* ---------- выбор услуги из блока «Обучение» ---------- */
  var serviceSel = document.getElementById('bService');
  document.querySelectorAll('[data-service]').forEach(function (el) {
    el.addEventListener('click', function () {
      var v = el.getAttribute('data-service');
      for (var i = 0; i < serviceSel.options.length; i++) {
        if (serviceSel.options[i].text === v) { serviceSel.selectedIndex = i; break; }
      }
    });
  });

  /* ---------- форма → чат ВКонтакте ---------- */
  var form = document.getElementById('bookForm');
  var nameI = document.getElementById('bName');
  var phoneI = document.getElementById('bPhone');
  var commentI = document.getElementById('bComment');
  var errP = document.getElementById('formErr');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errP.textContent = '';

    var name = nameI.value.trim();
    var phone = phoneI.value.trim();
    var digits = phone.replace(/\D/g, '');

    if (name.length < 2) {
      errP.textContent = 'Напишите, как к вам обращаться.';
      nameI.focus();
      return;
    }
    if (digits.length < 10) {
      errP.textContent = 'Проверьте номер телефона — нужно 10–11 цифр.';
      phoneI.focus();
      return;
    }

    var service = serviceSel.value;
    var comment = commentI.value.trim();

    var text = 'Здравствуйте, Анна! Хочу записаться.\n\n' +
      'Имя: ' + name + '\n' +
      'Телефон: ' + phone + '\n' +
      'Услуга: ' + service +
      (comment ? '\nКомментарий: ' + comment : '');

    copyText(text);
    var okP = document.getElementById('formOk');
    if (okP) okP.textContent = 'Текст заявки скопирован — вставьте его в чат ВКонтакте и отправьте.';

    setTimeout(function () {
      window.open(VK_CHAT, '_blank', 'noopener');
    }, 160);
  });

  function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () {});
        return;
      }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
  }

  /* ---------- плавный скролл с учётом липкой шапки ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var top = t.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: top, behavior: 'smooth' });
      history.replaceState(null, '', id);
    });
  });
})();
