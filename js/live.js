/* ============================================================
   Живые данные с панели управления: цены, тексты, фото, заявки
   ============================================================ */
(function () {
  'use strict';

  var API = 'https://anna-api-a.vercel.app';
  var VK_PAGE = 'https://vk.com/club236104684';
  var VK_CHAT = 'https://vk.com/write-236104684';
  var content = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- цены ---------- */
  function priceLabel(p) {
    if (!p.price) return 'бесплатно';
    return p.price + ' ₽';
  }

  function renderPrices(list) {
    var grid = document.querySelector('.price-grid');
    if (!grid) return;

    var half = Math.ceil(list.length / 2);
    var cols = [list.slice(0, half), list.slice(half)];

    grid.innerHTML = cols.map(function (col) {
      return '<div class="price-col">' + col.map(function (p) {
        return '<div class="prow"><span>' + esc(p.name) +
          (p.note ? '<small>' + esc(p.note) + '</small>' : '') +
          '</span><i></i><b class="' + (p.price ? '' : 'free') + '">' + esc(priceLabel(p)) + '</b></div>';
      }).join('') + '</div>';
    }).join('');
    grid.classList.add('reveal', 'in');
  }

  function renderOptions(list) {
    var sel = document.getElementById('bService');
    if (!sel) return;
    sel.innerHTML = list.map(function (p) {
      return '<option>' + esc(p.name) + ' — ' + esc(priceLabel(p)) + '</option>';
    }).join('') + '<option value="Обучение">Обучение мастеров</option>';

    // пресеты «записаться» — ищем по началу названия
    document.querySelectorAll('[data-service]').forEach(function (el) {
      el.addEventListener('click', function () {
        var v = el.getAttribute('data-service');
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].text.indexOf(v) === 0) { sel.selectedIndex = i; break; }
        }
      });
    });
  }

  /* ---------- тексты ---------- */
  function setHero(text) {
    var h1 = document.querySelector('.hero h1');
    if (!h1) return;
    var lines = String(text).split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) return;
    h1.innerHTML = lines.map(function (l, i) {
      return i === lines.length - 1 ? '<em>' + esc(l) + '</em>' : esc(l);
    }).join('<br>');
  }

  function setLead(text) {
    var el = document.querySelector('.hero .lead');
    if (el) el.textContent = text;
  }

  function setAbout(text) {
    var box = document.querySelector('.about-txt');
    if (!box) return;
    var paras = String(text).split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
    box.querySelectorAll('p:not(.kicker)').forEach(function (p) { p.remove(); });
    var anchor = box.querySelector('.ticks');
    paras.forEach(function (t) {
      var p = document.createElement('p');
      p.textContent = t;
      if (anchor) box.insertBefore(p, anchor);
      else box.appendChild(p);
    });
  }

  function setPhone(display) {
    var digits = String(display).replace(/\D/g, '');
    if (digits.length < 10) return;
    if (digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
      a.setAttribute('href', 'tel:+' + digits);
      if (/^[\d\s()+-]+$/.test(a.textContent.trim())) a.textContent = display;
    });
  }

  function vkChat(url) {
    var m = /^https?:\/\/(?:m\.)?vk\.(?:com|me)\/([A-Za-z0-9_.-]+)/i.exec(String(url || ''));
    if (!m) return VK_CHAT;
    var name = m[1].replace(/^@/, '');
    var num = /^(?:club|public)(\d+)$/i.exec(name);
    return 'https://vk.com/write-' + (num ? num[1] : name);
  }

  function setVk(url) {
    if (!url) return;
    VK_PAGE = url;
    VK_CHAT = vkChat(url);
    document.querySelectorAll('a[href*="vk.com"], a[data-vk]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('data-vk') === 'chat' ? VK_CHAT : VK_PAGE);
    });
  }

  /* ---------- копирование текста без API ---------- */
  function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () {});
        return true;
      }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  /* ---------- фото ---------- */
  function setPhotos(photos, version) {
    if (!photos) return;
    Object.keys(photos).forEach(function (key) {
      if (!photos[key]) return;
      if (!/^[a-z0-9-]+$/i.test(key)) return;
      var src = API + '/api/photo?key=' + encodeURIComponent(key) + '&v=' + encodeURIComponent(version || '1');
      document.querySelectorAll('[data-photo="' + key + '"]').forEach(function (img) {
        img.setAttribute('src', src);
        img.removeAttribute('srcset');
      });
      // лайтбокс цветных карточек
      document.querySelectorAll('.color-card[data-img]').forEach(function (fig) {
        if (fig.getAttribute('data-img') === 'assets/' + key + '.jpg') {
          fig.setAttribute('data-img', src);
        }
      });
    });
  }

  /* ---------- применение ---------- */
  function apply(c) {
    if (Array.isArray(c.prices) && c.prices.length) {
      renderPrices(c.prices);
      renderOptions(c.prices);
    }
    var t = c.texts || {};
    if (t.hero) setHero(t.hero);
    if (t.lead) setLead(t.lead);
    if (t.about) setAbout(t.about);
    if (t.phone) setPhone(t.phone);
    if (t.vk) setVk(t.vk);
    setPhotos(c.photos, c.updatedAt ? new Date(c.updatedAt).getTime() : Date.now());
  }

  fetch(API + '/api/content', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (j && j.content) {
        content = j.content;
        apply(j.content);
      }
    })
    .catch(function () {});

  /* ---------- форма: заявка в панель + чат ВКонтакте ---------- */
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== 'bookForm') return;
    e.preventDefault();
    e.stopImmediatePropagation();

    var nameI = document.getElementById('bName');
    var phoneI = document.getElementById('bPhone');
    var commentI = document.getElementById('bComment');
    var serviceSel = document.getElementById('bService');
    var errP = document.getElementById('formErr');
    if (!nameI || !phoneI || !serviceSel || !errP) return;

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
    var comment = commentI ? commentI.value.trim() : '';

    // заявка в панель управления
    try {
      fetch(API + '/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, phone: phone, service: service, comment: comment, source: 'site' })
      }).catch(function () {});
    } catch (err) {}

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
  }, true);
})();
