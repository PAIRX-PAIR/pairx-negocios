/* Try the Look. — Runway (<runway-section>), bolsa local y aviso. JavaScript sin dependencias. */
(function () {
  'use strict';

  var ASSETS = 'https://reel-ref-try-the-look.vercel.app/assets/';
  var SHOP = 'https://nike-makknzjs.myshopify.com/';
  var UID = 'template--28035983671601__the_runway_wdM8BG';

  var SHOE = ['40', '41', '42', '43', '44', '45', '46'];
  var WEAR = ['S', 'L', 'M', 'XL'];
  var NIKEY = 'Nikey | Password: 1';
  function seq(start, len, step) { var a = []; for (var i = 0; i < len; i++) a.push(start + i * step); return a; }

  function product(id, name, vendor, price, values, ids, height, sheetHeight) {
    return {
      id: id, name: name, vendor: vendor, price: price,
      legend: values === SHOE ? 'Shoe size' : 'Size',
      values: values,
      variants: values.map(function (v, i) { return { id: ids[i], a: true, o: [v] }; }),
      image: ASSETS + 'source-' + id + '.webp',
      h: height, sh: sheetHeight,
      url: SHOP + 'products/' + id
    };
  }

  /* Mismo orden que la tabla de productos del catálogo original. */
  var ITEMS = [
    product('tatum-5-orbit-copy', 'Air Jordan 12 Retro', NIKEY, 149, SHOE, seq(57015167025457, 7, 32768), 400, 160),
    product('tshirt', 'Tshirt', 'Nike', 199, WEAR, seq(56835911582001, 4, 32768), 563, 225),
    product('sweatshirt', 'Sweatshirt', 'Nike', 199, WEAR, seq(56835806396721, 4, 32768), 581, 232),
    product('tatum-5-orbit', 'Tatum 5 Orbit', NIKEY, 149, SHOE, seq(57015166730545, 7, 32768), 400, 160),
    product('hoodie-black', 'Hoodie Black', 'Nike', 199, WEAR, seq(56836251681073, 4, 32768), 536, 214),
    product('sweatshirt-plus', 'Sweatshirt Plus', 'Nike', 199, WEAR, seq(56836143743281, 4, 32768), 610, 244),
    product('hoodie', 'Hoodie', 'Nike', 199, WEAR, seq(56836002185521, 4, 32768), 555, 222),
    product('air-jordan-12-retro-copy', 'Luka 5', NIKEY, 149, SHOE, seq(57015176364337, 7, 32768), 400, 160)
  ];
  var P = {};
  ITEMS.forEach(function (p) { P[p.id] = p; });

  var A = 'tatum-5-orbit-copy', T = 'tshirt', S = 'sweatshirt', O = 'tatum-5-orbit',
      HB = 'hoodie-black', SP = 'sweatshirt-plus', H = 'hoodie', L = 'air-jordan-12-retro-copy';
  var PINS_A = [[47, 27], [48, 58], [45, 96]];
  var PINS_B = [[50, 28], [48, 58], [45, 88]];
  var LOOKS = [
    { key: 'bndthK', name: 'The City Edit', model: 1, pieces: [A, T, S], pins: PINS_A },
    { key: 'XckgG6', name: 'Gallery Opening', model: 5, pieces: [O, HB, T], isNew: HB, pins: PINS_B },
    { key: 'rLfAhC', name: 'Gallery Opening', model: 4, pieces: [SP, O, T], isNew: O, pins: PINS_B },
    { key: 'FKg67q', name: 'Studio Day', model: 6, pieces: [HB, A, T], pins: PINS_B },
    { key: '8KREEE', name: 'Studio Day', model: 3, pieces: [S, O, T], pins: PINS_B },
    { key: 'N3bfm9', name: 'Studio Day', model: 2, pieces: [H, L, T], pins: PINS_B }
  ];
  /* original-look-N usa el mismo número que model-N */
  function small(look) { return ASSETS + 'model-' + look.model + '-640.webp'; }
  function large(look) { return ASSETS + 'original-look-' + look.model + '.webp'; }

  function money(v) { return '$' + v.toFixed(2); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mod(v, m) { return ((v % m) + m) % m; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  var phoneMQ = matchMedia('(max-width: 749px)');

  /* ---------- Bolsa local ---------- */
  var KEY = 'runway-styling-bag-v3';
  var toastTimer = 0;
  var Bag = {
    entries: (function () {
      try {
        var raw = JSON.parse(localStorage.getItem(KEY) || '[]');
        return raw.filter(function (e) {
          return e && Number.isSafeInteger(e.id) && Number.isSafeInteger(e.quantity) && e.quantity >= 1 && e.quantity <= 20;
        }).slice(0, 50);
      } catch (err) { return []; }
    })(),
    find: function (id) {
      for (var i = 0; i < ITEMS.length; i++) {
        var v = ITEMS[i].variants.filter(function (x) { return x.id === id; })[0];
        if (v) return { item: ITEMS[i], variant: v };
      }
      return null;
    },
    save: function () { try { localStorage.setItem(KEY, JSON.stringify(this.entries)); } catch (err) { /* sin almacenamiento */ } },
    add: function (list) {
      var self = this;
      list.forEach(function (it) {
        var f = self.find(it.id);
        if (!f || !f.variant.a) throw new Error('Please choose an available size.');
      });
      list.forEach(function (it) {
        var e = self.entries.filter(function (x) { return x.id === it.id; })[0];
        if (e) e.quantity = Math.min(20, e.quantity + it.quantity);
        else self.entries.push({ id: it.id, quantity: it.quantity });
      });
      this.save();
      this.render();
      this.toast(list.length > 1 ? 'Look saved to your styling bag' : 'Piece saved to your styling bag');
    },
    toast: function (msg) {
      var el = document.getElementById('bag-status');
      el.textContent = msg;
      el.classList.add('is-on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2500);
    },
    render: function () {
      var self = this;
      var count = this.entries.reduce(function (s, e) { return s + e.quantity; }, 0);
      document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = count; });
      var box = document.getElementById('bag-items');
      var total = 0;
      box.textContent = '';
      this.entries.forEach(function (e) {
        var f = self.find(e.id);
        if (!f) return;
        var p = f.item;
        total += p.price * e.quantity;
        var row = document.createElement('div');
        row.className = 'bag-row';
        row.innerHTML = '<img src="' + p.image + '" width="60" height="80" alt="' + p.name + '">' +
          '<div><h3>' + p.name + '</h3><p>Size ' + f.variant.o[0] + ' · Quantity ' + e.quantity + ' · ' + money(p.price) + '</p>' +
          '<a href="' + p.url + '" target="_blank" rel="noopener noreferrer">View original piece ↗</a></div>' +
          '<button type="button" class="bag-remove" aria-label="Remove ' + p.name + '">×</button>';
        row.querySelector('button').addEventListener('click', function () {
          self.entries = self.entries.filter(function (x) { return x !== e; });
          self.save();
          self.render();
        });
        box.appendChild(row);
      });
      if (!box.children.length) box.innerHTML = '<p class="bag-note">Your styling bag is empty. Choose a size beside a piece to save it.</p>';
      document.getElementById('bag-total').textContent = total ? 'Reference subtotal ' + money(total) : '';
      document.getElementById('export-bag').disabled = !total;
    },
    download: function () {
      var self = this;
      var parts = ['RUNWAY — STYLING SHORTLIST', 'Reference prices; no order or payment has been placed.', ''];
      this.entries.forEach(function (e) {
        var f = self.find(e.id);
        if (f) parts.push(f.item.name + ' · Size ' + f.variant.o[0] + ' · Quantity ' + e.quantity + '\n' + f.item.url);
      });
      var url = URL.createObjectURL(new Blob([parts.join('\n\n')], { type: 'text/plain;charset=utf-8' }));
      var a = document.createElement('a');
      a.href = url;
      a.download = 'runway-outfit-shortlist.txt';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
  };

  function initBag() {
    var dialog = document.getElementById('bag-dialog');
    document.getElementById('open-bag').addEventListener('click', function () { Bag.render(); dialog.showModal(); });
    document.getElementById('close-bag').addEventListener('click', function () { dialog.close(); });
    document.getElementById('export-bag').addEventListener('click', function () { Bag.download(); });
    dialog.addEventListener('click', function (e) {
      if (e.target !== dialog) return;
      var r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    Bag.render();
  }

  /* ---------- Marcado ---------- */
  function svg(cls, w, h, box, d, sw) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' width="' + w + '" height="' + h + '" viewBox="' + box +
      '" fill="none" stroke="currentColor" stroke-width="' + sw + '" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  function modelImg(look) {
    return '<img src="' + small(look) + '" srcset="' + small(look) + ' 640w, ' + large(look) + ' 1080w" ' +
      'sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px" loading="eager" decoding="async" width="1100" height="1956" ' +
      'draggable="false" data-model-image alt="' + look.name + '">';
  }
  function bodyHTML(look, i) {
    return '<div class="rw__model" data-rw-model data-index="' + i + '" aria-hidden="true"><span class="rw__shadow"></span>' +
      '<div class="rw__figure" style="--rw-ar:.5625"><div class="rw__art">' + modelImg(look) +
      '<button type="button" class="rw__hit" data-rw-go="' + i + '" aria-label="Look ' + (i + 1) + ': ' + look.name + '" tabindex="-1"></button>' +
      '</div></div></div>';
  }
  function heroHTML(look, i) {
    var pins = look.pieces.map(function (id, j) {
      var n = j + 1;
      return '<button type="button" class="rw__pin" data-rw-pin="' + n + '" data-tip="' + P[id].name + '" style="left:' + look.pins[j][0] +
        '%;top:' + look.pins[j][1] + '%;--pi:' + n + '" aria-label="' + n + ': ' + P[id].name + '" tabindex="-1"><span class="rw__pin-dot">' + n + '</span></button>';
    }).join('');
    return '<div class="rw__hero' + (i === 0 ? ' is-on' : '') + '" data-rw-hero data-index="' + i + '" data-name="' + look.name +
      '" data-label="Look ' + (i + 1) + ': ' + look.name + '" data-probe="' + small(look) + '"' + (i ? ' aria-hidden="true"' : '') + '>' +
      '<div class="rw__morph"><span class="rw__shadow"></span><div class="rw__figure" style="--rw-ar:.5625"><div class="rw__art">' + modelImg(look) +
      '<button type="button" class="rw__zoom" data-rw-zoom aria-label="View look: ' + look.name + '" tabindex="' + (i ? -1 : 0) + '"></button>' +
      '<div class="rw__pins">' + pins + '</div></div></div></div></div>';
  }
  function itemHTML(look, id, j) {
    var p = P[id], n = j + 1, ref = UID + '-look_' + look.key + '-' + n;
    var link = ' href="' + p.url + '" target="_blank" rel="noopener noreferrer"';
    var pills = p.values.map(function (v, k) {
      return '<label class="rw__pill"><input type="radio" name="Opt-' + ref + '-1" value="' + v + '" data-rw-option="0"' +
        (k ? '' : ' checked') + '><span class="rw__pill-label">' + v + '</span></label>';
    }).join('');
    return '<li class="rw__item" data-rw-card="' + n + '" data-product="' + id + '" data-title="' + p.name + '" style="--i:' + n + '">' +
      (look.isNew === id ? '<span class="rw__tag"><span class="rw__tag-text">New</span></span>' : '') +
      '<a class="rw__media"' + link + ' tabindex="-1" aria-hidden="true"><img src="' + p.image + '" loading="lazy" decoding="async" alt="" width="400" height="' + p.h + '"><span class="rw__num">' + n + '</span></a>' +
      '<div class="rw__info"><span class="rw__type">' + p.vendor + '</span><a class="rw__name"' + link + '>' + p.name + '</a><span class="rw__price"><span>' + money(p.price) + '</span></span></div>' +
      '<button type="button" class="rw__add" data-rw-add aria-expanded="false" aria-controls="Picker-' + ref + '" aria-label="Add to bag: ' + p.name + '" data-added-label="Added to bag: ' + p.name + '">' +
        svg('rw__plus', 20, 20, '0 0 24 24', 'M12 4v16M4 12h16', 1.3) + svg('rw__check', 20, 20, '0 0 24 24', 'M4.5 12.5l5 5L19.5 7', 1.5) +
        svg('rw__spin', 18, 18, '0 0 24 24', 'M12 3a9 9 0 1 1-9 9', 1.5) + '</button>' +
      '<div class="rw__picker" data-rw-picker id="Picker-' + ref + '" hidden>' +
        '<div class="rw__picker-head"><img src="' + p.image + '" loading="lazy" alt="" width="160" height="' + p.sh + '"><div><span class="rw__picker-title">' + p.name + '</span><span class="rw__picker-price">' + money(p.price) + '</span></div>' +
        '<button type="button" class="rw__pick-close" data-rw-pick-close aria-label="Close">×</button></div>' +
        '<fieldset class="rw__opt"><legend class="rw__opt-name">' + p.legend + '</legend><div class="rw__values">' + pills + '</div></fieldset>' +
        '<button type="button" class="rw__confirm" data-rw-confirm><span data-rw-confirm-label data-add="Add to bag">Add to bag</span><span class="rw__sr"> — ' + p.name + '</span></button>' +
      '</div></li>';
  }
  function panelHTML(look, i) {
    return '<div class="rw__look-panel' + (i === 0 ? ' is-in' : '') + '" data-rw-panel="' + i + '"' + (i ? ' hidden' : '') + '>' +
      '<div class="rw__mhead"><span class="rw__mhead-title">' + look.name + '</span><span class="rw__label">3 pieces</span></div>' +
      '<ul class="rw__items" role="list">' + look.pieces.map(function (id, j) { return itemHTML(look, id, j); }).join('') + '</ul>' +
      '<div class="rw__bundle has-rule"><p class="rw__msg" data-rw-msg role="status" aria-live="polite"></p>' +
      '<div class="rw__bundle-row"><span class="rw__bundle-copy"><span class="rw__bundle-title">Complete the look</span><span class="rw__bundle-note">Bundle all 3 and save 10%</span></span>' +
      '<span class="rw__bundle-price"><s>$547.00</s><strong>$492.30</strong></span></div>' +
      '<button type="button" class="rw__cta" data-rw-all><span class="rw__cta-add">Add full look to bag</span><span class="rw__cta-m">Add full look — $492.30</span><span class="rw__cta-done">Full look in your bag</span>' +
      svg('rw__cta-arrow', 22, 12, '0 0 26 14', 'M1 7h24M19 1l6 6-6 6', 1.4) + svg('rw__cta-spin', 16, 16, '0 0 24 24', 'M12 3a9 9 0 1 1-9 9', 1.8) +
      '</button></div><template data-rw-pieces-text>3 pieces</template></div>';
  }
  function sectionHTML() {
    var ticks = LOOKS.map(function (l, i) {
      return '<button type="button" class="rw__tick" data-rw-tick="' + i + '" aria-current="' + (i === 0) + '" aria-label="Look ' + (i + 1) + ': ' + l.name + '">' +
        '<span class="rw__tick-bar"></span><span class="rw__tick-label">' + pad(i + 1) + '<span class="rw__tick-name">&nbsp;&nbsp;' + l.name + '</span></span></button>';
    }).join('');
    return '<div class="rw__sticky"><div class="rw__grid"><div class="rw__left">' +
      '<div class="rw__head"><div class="rw__intro"><h2 class="rw__title">Try the Look.</h2><p class="rw__sub">Six looks, styled head to toe. Tap a pin to see the piece.</p></div>' +
      '<span class="rw__sr" aria-live="polite" aria-atomic="true" data-rw-live></span></div>' +
      '<div class="rw__stage" data-rw-stage tabindex="0" role="region" aria-roledescription="carousel" aria-label="Try the Look. — use arrow keys or swipe to change look">' +
        '<div class="rw__actors" data-rw-actors>' + LOOKS.map(bodyHTML).join('') + '</div>' +
        '<div class="rw__heroes" data-rw-heroes>' + LOOKS.map(heroHTML).join('') + '</div>' +
        '<span class="rw__sweep" aria-hidden="true"></span>' +
        '<span class="rw__cursor" data-rw-cursor aria-hidden="true"><span class="rw__cursor-in"><span class="rw__cursor-label rw__cursor-drag">Drag</span><span class="rw__cursor-label rw__cursor-view">View</span></span></span>' +
        '<span class="rw__walk" aria-hidden="true"><span class="rw__walk-line"></span></span>' +
      '</div>' +
      '<div class="rw__controls">' +
        '<button type="button" class="rw__icon rw__prev" data-rw-prev aria-label="Previous look">' + svg('', 26, 14, '0 0 26 14', 'M25 7H1M7 1L1 7l6 6', 1.3) + '</button>' +
        '<div class="rw__ticks">' + ticks + '</div>' +
        '<button type="button" class="rw__icon rw__auto" data-rw-auto aria-pressed="false" aria-label="Autoplay">' +
          '<svg class="rw__ic-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>' +
          '<svg class="rw__ic-pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z"/></svg></button>' +
        '<button type="button" class="rw__icon rw__next" data-rw-next aria-label="Next look">' + svg('', 26, 14, '0 0 26 14', 'M1 7h24M19 1l6 6-6 6', 1.3) + '</button>' +
      '</div>' +
      '<div class="rw__lb" data-rw-lb data-word="Look" role="region" aria-label="View look" aria-hidden="true"><div class="rw__lb-stage" data-rw-lb-stage></div>' +
        '<div class="rw__lb-top"><p class="rw__lb-cap"><span class="rw__lb-kicker" data-rw-lb-kicker></span><span class="rw__lb-name" data-rw-lb-name></span></p>' +
        '<button type="button" class="rw__lb-close" data-rw-zoom-close aria-label="Close">' + svg('', 16, 16, '0 0 24 24', 'M5 5l14 14M19 5L5 19', 1.5) + '</button></div>' +
        '<p class="rw__lb-hint">Tap a dot to shop the piece</p></div>' +
      '</div>' +
      '<div class="rw__panel has-rule"><div class="rw__panel-inner"><div class="rw__panel-head"><h3 class="rw__panel-title">In this look</h3><span class="rw__label" data-rw-pieces>3 pieces</span></div>' +
      LOOKS.map(panelHTML).join('') + '</div></div></div></div>';
  }

  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- Sección ---------- */
  var SHEET_VARS = ['--rw-panel', '--rw-text', '--rw-muted', '--rw-line', '--rw-accent', '--rw-on-accent', '--rw-btn-bg', '--rw-btn-fg', '--rw-btn-radius',
    '--rw-pill-radius', '--rw-bar-r', '--rw-thumb-radius', '--rw-pt-size', '--rw-price', '--rw-opt', '--rw-ease', '--rw-ease-sheet', '--rw-ease-spring'];

  class RunwaySection extends HTMLElement {
    connectedCallback() {
      if (this.stage) return;
      var self = this;
      this.innerHTML = sectionHTML();
      var q = function (s) { return self.querySelector(s); };
      var qa = function (s) { return Array.prototype.slice.call(self.querySelectorAll(s)); };

      this.stage = q('[data-rw-stage]');
      this.heroes = qa('[data-rw-hero]');
      this.ticks = qa('[data-rw-tick]');
      this.panels = qa('[data-rw-panel]');
      this.live = q('[data-rw-live]');
      this.pieces = q('[data-rw-pieces]');
      this.autoBtn = q('[data-rw-auto]');
      this.lb = q('[data-rw-lb]');
      this.lbStage = q('[data-rw-lb-stage]');
      this.panel = q('.rw__panel');

      var n = this.n = LOOKS.length;
      this.N = n * Math.ceil(8 / n);
      var actors = q('[data-rw-actors]');
      var originals = qa('[data-rw-model]');
      for (var i = n; i < this.N; i++) {
        var c = originals[i % n].cloneNode(true);
        c.setAttribute('data-rw-clone', '');
        c.querySelector('img').loading = 'lazy';
        actors.appendChild(c);
      }
      this.reduced = reduceMQ.matches;
      var start = this.reduced ? 0 : 1.15;
      this.index = 0; this.target = 0; this.cur = -start; this.vel = 0;
      this.bodies = qa('[data-rw-model]').map(function (el, a) {
        return { el: el, a: a, look: a % n, hit: el.querySelector('.rw__hit'), w: 0, x: a + start, g: a + start, v: 0, goal: a, trip: false, from: 0, blur: -1 };
      });
      this.playing = false; this.engaged = false; this.visible = false; this.revealed = false;
      this.panelHover = false; this.zoomed = false; this.drag = null; this.raf = 0; this.sheet = null;

      this.cards = qa('.rw__item');
      this.cards.forEach(function (card) {
        card.picker = card.querySelector('[data-rw-picker]');
        card.picker.card = card;
        card.addBtn = card.querySelector('[data-rw-add]');
      });

      qa('img[data-model-image]').forEach(function (img) {
        var done = function () { img.classList.add('is-decoded'); };
        img.decode().then(done).catch(function () {
          if (img.naturalWidth) done(); else img.addEventListener('load', done, { once: true });
        });
      });
      this.detectFeet();
      this.bind();
      this.setIndex(0, true);
      this.measure();

      this.classList.add('rw--js');
      this.io = new IntersectionObserver(function (es) {
        self.visible = es[es.length - 1].isIntersecting;
        if (self.visible) self.kick();
      }, { threshold: 0 });
      this.io.observe(this);
      var reveal = function () {
        self.classList.add('is-revealed');
        self.revealed = true;
        self.visible = true;
        self.kick();
        if (!self.reduced) self.play(true);
      };
      if (this.reduced) reveal();
      else {
        this.io2 = new IntersectionObserver(function (es) {
          if (!es.some(function (e) { return e.isIntersecting; })) return;
          self.io2.disconnect();
          requestAnimationFrame(function () { requestAnimationFrame(reveal); });
        }, { threshold: 0, rootMargin: '0px 0px -22% 0px' });
        this.io2.observe(this);
      }
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.raf); cancelAnimationFrame(this.cursorRaf);
      clearTimeout(this.timer); clearTimeout(this.resizeTimer);
      [this.io, this.io2, this.ro].forEach(function (o) { if (o) o.disconnect(); });
      window.removeEventListener('resize', this.onResize);
      window.removeEventListener('pointerup', this.onUp);
      document.removeEventListener('visibilitychange', this.onVisibility);
      this.closeSheet();
    }

    bind() {
      var self = this, stage = this.stage;

      this.addEventListener('click', function (e) {
        if (self.lastDrag && performance.now() - self.lastDrag < 60) { e.stopPropagation(); e.preventDefault(); }
      }, true);
      this.addEventListener('click', function (e) { self.onClick(e); });
      this.addEventListener('change', function (e) { self.onChange(e); });
      this.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') self.onEscape(e);
      });
      this.panel.addEventListener('click', function (e) { if (e.target.closest('button,a,input,select,label')) self.engage(); });
      this.panel.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') self.panelHover = true; });
      this.panel.addEventListener('pointerleave', function (e) {
        if (e.pointerType !== 'mouse') return;
        self.panelHover = false;
        self.restartBar();
      });
      this.panel.addEventListener('pointerover', function (e) {
        var card = e.target.closest('.rw__item');
        if (card && e.pointerType === 'mouse' && !card.classList.contains('is-hot')) self.hot(card.dataset.rwCard);
      });
      this.panel.addEventListener('pointerout', function (e) {
        var card = e.target.closest('.rw__item');
        if (card && !card.contains(e.relatedTarget)) self.hot(null);
      });

      stage.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); self.next(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); self.prev(); }
      });

      var acc = 0, locked = false;
      stage.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || self.zoomed) return;
        e.preventDefault();
        if (locked) return;
        acc += e.deltaX;
        if (Math.abs(acc) > 45) {
          if (acc > 0) self.next(); else self.prev();
          acc = 0; locked = true;
          setTimeout(function () { locked = false; }, 520);
        }
      }, { passive: false });

      stage.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        self.drag = { x: e.clientX, y: e.clientY, t: self.target, id: e.pointerId, on: false, samples: [{ x: e.clientX, time: e.timeStamp }] };
      });
      stage.addEventListener('pointermove', function (e) {
        var d = self.drag;
        if (!d || e.pointerId !== d.id) return;
        if (e.pointerType === 'mouse' && !(e.buttons & 1)) { self.onUp(e); return; }
        var dx = e.clientX - d.x, dy = e.clientY - d.y;
        d.samples.push({ x: e.clientX, time: e.timeStamp });
        if (d.samples.length > 6) d.samples.shift();
        if (!d.on) {
          if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { self.drag = null; return; }
          if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
            d.on = true;
            self.classList.add('is-dragging');
            try { stage.setPointerCapture(d.id); } catch (err) { /* puntero ya liberado */ }
          } else return;
        }
        self.target = d.t - dx / self.unit;
        self.setStill(false);
        self.kick();
      });
      this.onUp = function (e) {
        var d = self.drag;
        if (!d || e.pointerId !== d.id) return;
        self.drag = null;
        if (!d.on) return;
        self.classList.remove('is-dragging');
        self.lastDrag = performance.now();
        var dx = e.clientX - d.x, first = d.samples[0], last = d.samples[d.samples.length - 1];
        var vx = last.time > first.time ? (last.x - first.x) / (last.time - first.time) : 0;
        var from = Math.round(d.t), to = from;
        if (self.mobile) {
          if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) to = from - (dx > 0 ? 1 : -1);
        } else {
          to = Math.round(self.target - vx * 160 / self.unit);
          if (to === from && Math.abs(vx) > 0.3) to = from - (vx > 0 ? 1 : -1);
          to = clamp(to, from - 2, from + 2);
        }
        self.moveTo(to);
      };
      stage.addEventListener('pointercancel', this.onUp);
      window.addEventListener('pointerup', this.onUp);

      this.bindCursor();

      this.onResize = function () {
        clearTimeout(self.resizeTimer);
        self.resizeTimer = setTimeout(function () { self.measure(); }, 120);
      };
      window.addEventListener('resize', this.onResize);
      var lastSize = '';
      this.ro = new ResizeObserver(function () {
        var size = stage.clientWidth + 'x' + stage.clientHeight;
        if (size !== lastSize) { lastSize = size; self.measure(); }
      });
      this.ro.observe(stage);
      this.onVisibility = function () { if (!document.hidden) self.kick(); };
      document.addEventListener('visibilitychange', this.onVisibility);
    }

    bindCursor() {
      var self = this, stage = this.stage, el = this.querySelector('[data-rw-cursor]');
      if (!matchMedia('(hover: hover) and (pointer: fine)').matches) { el.remove(); return; }
      this.classList.add('rw--cursor');
      var x = 0, y = 0, tx = 0, ty = 0;
      var step = function () {
        var k = self.reduced ? 1 : 0.18;
        x += (tx - x) * k; y += (ty - y) * k;
        el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
        self.cursorRaf = (Math.abs(tx - x) > 0.2 || Math.abs(ty - y) > 0.2) ? requestAnimationFrame(step) : 0;
      };
      stage.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = stage.getBoundingClientRect();
        tx = e.clientX - r.left; ty = e.clientY - r.top;
        if (!el.classList.contains('is-on')) { x = tx; y = ty; el.classList.add('is-on'); }
        var dragging = self.classList.contains('is-dragging');
        el.classList.toggle('is-view', !dragging && !!e.target.closest('.rw__zoom'));
        el.classList.toggle('is-link', !dragging && !!e.target.closest('.rw__pin,.rw__hit'));
        if (!self.cursorRaf) step();
      });
      stage.addEventListener('pointerleave', function () { el.classList.remove('is-on', 'is-link', 'is-view'); });
    }

    /* ---- medidas ---- */
    measure() {
      var mobile = phoneMQ.matches;
      if (this.mobile !== undefined && mobile !== this.mobile && !mobile) this.closeSheet();
      this.mobile = mobile;
      this.ring = !mobile;
      this.classList.toggle('rw--ring', this.ring);
      var self = this, header = 0;
      document.querySelectorAll('.shopify-section-group-header-group, #shopify-section-header, #shopify-section-announcement-bar').forEach(function (el) {
        if (!el.contains(self)) header += el.offsetHeight;
      });
      var frame;
      if (!mobile) frame = Math.max(380, innerHeight - header);
      else {
        if (!this.vh || innerWidth !== this.vw || Math.abs(innerHeight - this.vh) >= 160) { this.vh = innerHeight; this.vw = innerWidth; }
        frame = this.vh * clamp(109, 50, 120) / 100;
      }
      this.style.setProperty('--rw-frame-h', Math.round(frame) + 'px');
      var rect = this.stage.getBoundingClientRect();
      var W = this.W = rect.width, H = this.H = rect.height;
      if (!W || !H) return;
      this.fs = this.ring ? 1.08 : 1;
      this.style.setProperty('--rw-fs', this.fs);
      var modelH = this.ring ? Math.max(200, Math.round((H - 34 - 18) / 1.08)) : Math.max(200, Math.round(H - (mobile ? 24 : 36) - 18));
      this.stage.style.setProperty('--rw-model-h', modelH + 'px');
      var hx = this.ring ? 0.5 * W : 0.3 * W, hy = this.ring ? 34 : 22;
      this.stage.style.setProperty('--rw-hx', hx + 'px');
      this.stage.style.setProperty('--rw-hy', hy + 'px');
      this.style.setProperty('--rw-ax', (hx / W * 100) + '%');
      this.unit = this.ring ? Math.max(120, 0.3 * W) : Math.max(90, W * 0.32 * 1.6);
      this.bodies.forEach(function (s) { s.w = s.el.offsetWidth || modelH * 0.5625; });
      this.render();
      this.kick();
    }

    detectFeet() {
      var self = this;
      this.heroes.forEach(function (hero, i) {
        var img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function () {
          try {
            var w = 48, h = Math.round(img.naturalHeight * w / img.naturalWidth);
            var c = document.createElement('canvas');
            c.width = w; c.height = h;
            var ctx = c.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, w, h);
            var data = ctx.getImageData(0, 0, w, h).data, last = -1;
            for (var y = h - 1; y >= 0 && last < 0; y--) {
              for (var x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 40) { last = y; break; }
            }
            if (last < 0) return;
            var foot = clamp((h - 1 - last) / h, 0, 0.4);
            hero.style.setProperty('--rw-foot', foot);
            self.bodies.forEach(function (s) { if (s.look === i) s.el.style.setProperty('--rw-foot', foot); });
          } catch (err) { /* lienzo sin permiso: queda en 0 */ }
        };
        img.src = hero.dataset.probe;
      });
    }

    /* ---- animación ---- */
    setStill(v) { this.still = v; this.classList.toggle('rw--still', v); }

    kick() {
      var self = this;
      if (this.raf || !this.revealed || !this.visible || document.hidden) return;
      this.last = 0;
      this.raf = requestAnimationFrame(function (t) { self.frame(t); });
    }

    frame(t) {
      var self = this;
      var dt = this.last ? Math.min(0.034, (t - this.last) / 1000) : 1 / 60;
      this.last = t;
      var moving = this.ring ? this.stepRing(dt) : this.stepLine(dt);
      this.setStill(!moving && !this.drag);
      this.render();
      this.raf = (moving || (this.drag && this.drag.on)) && this.visible && !document.hidden
        ? requestAnimationFrame(function (ts) { self.frame(ts); }) : 0;
    }

    stepRing(dt) {
      var K = 95, C = 2 * Math.sqrt(K), h = dt / 3;
      if (this.reduced) { this.cur = this.target; this.vel = 0; return false; }
      for (var i = 0; i < 3; i++) {
        this.vel += (-K * (this.cur - this.target) - C * this.vel) * h;
        this.cur += this.vel * h;
      }
      if (Math.abs(this.cur - this.target) <= 0.0005 && Math.abs(this.vel) <= 0.0005) { this.cur = this.target; this.vel = 0; return false; }
      return true;
    }

    stepLine(dt) {
      var N = this.N, K = 95, C = 2 * Math.sqrt(K), h = dt / 3, moving = false;
      var dragging = this.drag && this.drag.on;
      for (var j = 0; j < N; j++) {
        var s = this.bodies[j];
        var goal = mod(s.a - this.target, N);
        if (Math.abs(goal - s.goal) > N / 2) { s.trip = true; s.from = s.x; }
        s.goal = goal;
        if (this.reduced) { s.x = s.g = goal; s.v = 0; s.trip = false; continue; }
        var tau = dragging ? 0.016 : s.trip ? 0.1 : 0.03 + 0.04 * Math.min(goal, 4);
        s.g += (goal - s.g) * (1 - Math.exp(-dt / tau));
        for (var i = 0; i < 3; i++) {
          s.v += (-K * (s.x - s.g) - C * s.v) * h;
          s.x += s.v * h;
        }
        if (s.trip && Math.abs(s.x - goal) < 0.02) s.trip = false;
        if (Math.abs(s.x - goal) <= 0.0006 && Math.abs(s.v) <= 0.0006 && Math.abs(s.g - goal) <= 0.0006) { s.x = s.g = goal; s.v = 0; s.trip = false; }
        else moving = true;
      }
      return moving;
    }

    put(s, x, bottom, scale, opacity, blur, z) {
      if (x + s.w * scale / 2 < -4 || x - s.w * scale / 2 > this.W + 4) opacity = 0;
      var st = s.el.style;
      st.transform = 'translate3d(' + x.toFixed(2) + 'px,' + (-bottom).toFixed(2) + 'px,0) translateX(-50%) scale(' + scale.toFixed(4) + ')';
      st.opacity = opacity.toFixed(3);
      st.zIndex = z;
      st.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      st.pointerEvents = opacity < 0.5 ? 'none' : 'auto';
      var b = Math.round(blur * 10) / 10;
      if (b !== s.blur) { s.blur = b; st.filter = b <= 0.05 ? '' : 'blur(' + b + 'px)'; }
    }

    render() {
      if (!this.W) return;
      var W = this.W, H = this.H;
      if (this.ring) {
        var cx = 0.5 * W, R = 0.62 * W, Pz = 1.65 * W, floor = H - 34, horizon = 0.36 * H, step = 2 * Math.PI / this.N, fs = this.fs;
        for (var a = 0; a < this.N; a++) {
          var s = this.bodies[a];
          var phi = mod((s.a - this.cur) * step, 2 * Math.PI);
          if (phi > Math.PI) phi -= 2 * Math.PI;
          var persp = Pz / (Pz + R * (1 - Math.cos(phi)));
          var sl = Math.abs(phi) / step;
          var scale = persp * (1 + (fs - 1) * clamp(1 - sl, 0, 1));
          var feet = horizon + (floor - horizon) * persp;
          var blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
          var op = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1);
          if (this.still && sl < 0.02) op = 0;
          this.put(s, cx + R * Math.sin(phi) * persp, H - feet, scale, op, blur, Math.round(scale * 1000));
        }
        return;
      }
      var m = this.mobile, ax = m ? 0.3 : 0.4, ay = m ? 22 : 36, sx = m ? 0.32 : 0.125, sy = m ? 22 : 58, sr = 0.76, ex = m ? 0.55 : 0.38, d = m ? 4 : 5;
      for (var j = 0; j < this.N; j++) {
        var b = this.bodies[j], k = b.x, e = -1;
        if (b.trip) {
          var goal = b.goal, u = Math.min(1, Math.abs(b.x - b.from) / (Math.abs(goal - b.from) || 1));
          if (goal > b.from) { if (u < 0.5) e = 2 * u * 1.4; else k = goal + 2 * (1 - u); }
          else if (u < 0.5) k = b.from + 2 * u;
          else e = 2 * (1 - u) * 1.4;
        } else if (k < 0) e = Math.min(-k, 1.4);
        if (e >= 0) {
          this.put(b, W * (ax - ex * e), ay - 22 * e, 1 + 0.14 * e, Math.max(0, 1 - 1.05 * e), 4 * Math.min(e, 1), 1100);
          continue;
        }
        var o = k <= d - 1 ? 1 - 0.13 * k : Math.max(0, 0.61 * (d - k));
        if (this.still && Math.abs(k) < 0.02) o = 0;
        this.put(b, W * (ax + sx * k), ay + sy * k, Math.pow(sr, k), o, Math.min(0.9 * k, 3.2), 1000 - Math.round(10 * k));
      }
    }

    /* ---- índice y autoplay ---- */
    rank(a) {
      var k = mod(a - Math.round(this.target), this.N);
      return this.ring && k > this.N / 2 ? k - this.N : k;
    }

    updateBodies() {
      var reach = this.mobile ? 3 : 2;
      for (var j = 0; j < this.bodies.length; j++) {
        var s = this.bodies[j], k = this.rank(s.a), on = k !== 0 && Math.abs(k) <= reach;
        s.hit.tabIndex = on ? 0 : -1;
        s.hit.setAttribute('aria-hidden', String(!on));
        if (on) s.el.removeAttribute('aria-hidden'); else s.el.setAttribute('aria-hidden', 'true');
      }
    }

    setIndex(i, silent) {
      var changed = i !== this.index;
      var previous = this.index;
      this.index = i;
      this.updateBodies();
      if (!changed && !silent) return;
      if (changed) {
        this.closeZoom();
        this.closeSheet();
      }
      this.style.setProperty('--rw-progress', ((i + 1) / this.n).toFixed(3));
      this.heroes.forEach(function (hero, j) {
        hero.classList.toggle('is-on', j === i);
        hero.classList.toggle('was', changed && j === previous);
        if (j === i) hero.removeAttribute('aria-hidden'); else hero.setAttribute('aria-hidden', 'true');
        hero.querySelector('.rw__zoom').tabIndex = j === i ? 0 : -1;
      });
      this.ticks.forEach(function (tick, j) {
        tick.setAttribute('aria-current', String(j === i));
        tick.classList.toggle('is-past', j < i);
      });
      this.panels.forEach(function (p, j) { p.hidden = j !== i; if (!silent) p.classList.remove('is-in'); });
      this.pieces.textContent = this.panels[i].querySelector('[data-rw-pieces-text]').content.textContent;
      this.hot(null);
      if (!silent) {
        if (!this.reduced) {
          replay(this.stage, 'is-sweep');
          replay(this.panels[i], 'is-in');
          replay(this.pieces, 'is-swap');
        }
        this.live.textContent = 'Look ' + (i + 1) + ': ' + LOOKS[i].name;
      }
      this.restartBar();
    }

    moveTo(T) {
      this.target = T;
      this.setStill(false);
      this.setIndex(mod(T, this.n));
      this.kick();
    }
    next() { this.moveTo(Math.round(this.target) + 1); }
    prev() { this.moveTo(Math.round(this.target) - 1); }
    go(i) {
      var d = mod(i - this.index, this.n);
      if (d > this.n / 2) d -= this.n;
      this.moveTo(Math.round(this.target) + d);
    }

    play(on) {
      this.playing = on;
      this.classList.toggle('is-playing', on);
      this.autoBtn.setAttribute('aria-pressed', String(on));
      this.restartBar();
    }
    restartBar() {
      var self = this;
      clearTimeout(this.timer);
      this.ticks.forEach(function (t) { t.classList.remove('is-run'); });
      if (!this.playing) return;
      var tick = this.ticks[this.index];
      void tick.offsetWidth;
      tick.classList.add('is-run');
      this.timer = setTimeout(function () {
        if (self.playing && self.visible && !self.drag && !document.hidden && !self.panelHover && !self.zoomed && !self.engaged) self.next();
        else self.restartBar();
      }, 5000);
    }
    engage() {
      if (this.engaged) return;
      this.engaged = true;
      this.play(false);
    }

    /* ---- clics ---- */
    cardFrom(el) {
      var picker = el.closest('[data-rw-picker]');
      return picker ? picker.card : el.closest('.rw__item');
    }

    onClick(e) {
      var t = e.target, el;
      var on = function (s) { return (el = t.closest(s)); };
      if (on('[data-rw-pick-close]')) { this.closePicker(this.sheet ? this.sheet.card : this.cardFrom(el), true); return; }
      if (on('[data-rw-zoom-close]')) { this.closeZoom(); return; }
      if (this.zoomed && t.matches('[data-rw-lb], [data-rw-lb-stage], .rw__lb-top')) { this.closeZoom(); return; }
      if (on('[data-rw-zoom]')) { this.openZoom(); return; }
      if (on('[data-rw-next]')) { this.next(); return; }
      if (on('[data-rw-prev]')) { this.prev(); return; }
      if (on('[data-rw-tick]')) { this.go(Number(el.dataset.rwTick)); return; }
      if (on('[data-rw-auto]')) { if (!this.playing) this.engaged = false; this.play(!this.playing); return; }
      if (on('[data-rw-pin]')) { this.engage(); this.hot(el.dataset.rwPin, true); return; }
      if (on('[data-rw-go]')) {
        var body = el.closest('[data-rw-model]');
        var k = this.rank(this.bodies.filter(function (s) { return s.el === body; })[0].a);
        if (k === 0) this.openZoom();
        else if (Math.abs(k) < 6) this.moveTo(Math.round(this.target) + k);
        return;
      }
      if (on('[data-rw-confirm]')) { this.engage(); var card = this.cardFrom(el); this.select(card); this.addCards([card]); return; }
      if (on('[data-rw-add]')) {
        var c = this.cardFrom(el);
        if (c.classList.contains('is-added')) return;
        if (c.classList.contains('is-picking')) this.closePicker(c); else this.openPicker(c);
        return;
      }
      if (on('[data-rw-all]')) this.addAll(el.closest('[data-rw-panel]'), el);
    }

    onChange(e) {
      if (!e.target.matches('[data-rw-option]')) return;
      this.engage();
      this.select(this.cardFrom(e.target));
    }

    select(card) {
      var value = card.picker.querySelector('input:checked').value;
      var variant = P[card.dataset.product].variants.filter(function (v) { return v.a && v.o[0] === value; })[0];
      var btn = card.picker.querySelector('[data-rw-confirm]');
      var label = btn.querySelector('[data-rw-confirm-label]');
      btn.disabled = !variant;
      label.textContent = variant ? label.dataset.add : 'Sold out';
      if (variant) { card.dataset.selected = variant.id; card.dataset.touched = '1'; }
    }

    onEscape(e) {
      if (this.sheet) { e.preventDefault(); this.closePicker(this.sheet.card, true); }
      else if (this.zoomed) { e.preventDefault(); this.closeZoom(); }
    }

    /* ---- tallas y bolsa ---- */
    openPicker(card) {
      if (this.mobile) this.closeSheet();
      card.classList.add('is-picking');
      card.picker.hidden = false;
      card.addBtn.setAttribute('aria-expanded', 'true');
      if (this.mobile) this.openSheet(card);
      var radio = card.picker.querySelector('input:checked');
      radio.focus({ preventScroll: true });
      if (!this.mobile) this.reveal(card);
    }
    closePicker(card, focus) {
      if (!card) return;
      if (this.sheet && this.sheet.card === card) this.dock();
      card.classList.remove('is-picking');
      card.picker.hidden = true;
      if (card.addBtn.hasAttribute('aria-expanded')) card.addBtn.setAttribute('aria-expanded', 'false');
      if (focus) card.addBtn.focus({ preventScroll: true });
    }
    openSheet(card) {
      var self = this, host = document.createElement('div');
      host.className = 'rw-sheet-host';
      var cs = getComputedStyle(this);
      SHEET_VARS.forEach(function (v) { host.style.setProperty(v, cs.getPropertyValue(v)); });
      host.style.fontFamily = cs.fontFamily;
      host.style.color = cs.color;
      host.innerHTML = '<button type="button" class="rw__pick-scrim" data-rw-pick-close tabindex="-1" aria-hidden="true"></button>';
      host.appendChild(card.picker);
      document.body.appendChild(host);
      host.addEventListener('click', function (e) { self.onClick(e); });
      host.addEventListener('change', function (e) { self.onChange(e); });
      host.addEventListener('keydown', function (e) { if (e.key === 'Escape') self.onEscape(e); });
      this.sheet = { host: host, card: card };
      this.classList.add('rw--picking');
      requestAnimationFrame(function () { host.classList.add('is-open'); });
    }
    dock() {
      if (!this.sheet) return;
      this.sheet.card.appendChild(this.sheet.card.picker);
      this.sheet.host.remove();
      this.sheet = null;
      this.classList.remove('rw--picking');
    }
    closeSheet() { if (this.sheet) this.closePicker(this.sheet.card); }

    addCards(cards, button) {
      var self = this, panel = cards[0].closest('[data-rw-panel]') || this.panels[this.index];
      if (this.sheet && cards.indexOf(this.sheet.card) > -1) panel = this.panels[this.index];
      cards = cards.filter(function (c) { return !c.classList.contains('is-added') && !c.classList.contains('is-loading'); });
      if (!cards.length) return;
      cards.forEach(function (c) { c.classList.add('is-loading'); });
      if (button) button.classList.add('is-loading');
      Promise.resolve().then(function () {
        try {
          Bag.add(cards.map(function (c) { return { id: Number(c.dataset.selected), quantity: 1 }; }));
          cards.forEach(function (c) { self.markAdded(c); });
          self.checkComplete(panel);
          if (!self.reduced && self.mobile && navigator.vibrate) navigator.vibrate(12);
        } catch (err) {
          panel.querySelector('[data-rw-msg]').textContent = err.message || 'Couldn’t add to bag. Please try again.';
        }
        cards.forEach(function (c) { c.classList.remove('is-loading'); });
        if (button) button.classList.remove('is-loading');
      });
    }
    markAdded(card) {
      var focused = document.activeElement && (card.picker.contains(document.activeElement));
      this.closePicker(card, focused);
      card.classList.add('is-added');
      card.addBtn.setAttribute('aria-label', card.addBtn.dataset.addedLabel);
      card.addBtn.removeAttribute('aria-expanded');
    }
    checkComplete(panel) {
      var cards = panel.querySelectorAll('.rw__item');
      if (cards.length >= 2 && panel.querySelectorAll('.rw__item.is-added').length === cards.length) {
        panel.classList.add('is-complete');
        panel.querySelector('[data-rw-msg]').textContent = '';
      }
    }
    addAll(panel, button) {
      if (panel.classList.contains('is-complete') || button.classList.contains('is-loading')) return;
      var msg = panel.querySelector('[data-rw-msg]');
      msg.textContent = '';
      var cards = Array.prototype.slice.call(panel.querySelectorAll('.rw__item:not(.is-added)'));
      var ready = cards.filter(function (c) { return c.dataset.touched && c.dataset.selected; });
      var pending = cards.filter(function (c) { return ready.indexOf(c) < 0; });
      if (ready.length) this.addCards(ready, button);
      if (!pending.length) return;
      var self = this;
      (this.mobile ? pending.slice(0, 1) : pending).forEach(function (c) {
        if (!c.classList.contains('is-picking')) self.openPicker(c);
      });
      this.reveal(pending[0]);
      msg.textContent = 'Pick a size for: [items]'.replace('[items]', pending.map(function (c) { return c.dataset.title; }).join(', '));
    }

    reveal(card) {
      var list = card.parentElement, behavior = this.reduced ? 'auto' : 'smooth';
      if (list.scrollWidth > list.clientWidth + 2) {
        list.scrollTo({ left: list.scrollLeft + card.getBoundingClientRect().left - list.getBoundingClientRect().left - 20, behavior: behavior });
      } else if (list.scrollHeight > list.clientHeight + 2) {
        list.scrollTo({ top: list.scrollTop + card.getBoundingClientRect().top - list.getBoundingClientRect().top - 12, behavior: behavior });
      } else {
        var r = card.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight - 140) window.scrollBy({ top: r.top - 0.3 * innerHeight, behavior: behavior });
      }
    }

    hot(n, scroll) {
      this.querySelectorAll('.is-hot').forEach(function (el) { el.classList.remove('is-hot'); });
      if (n == null) return;
      var scope = this.zoomed ? this.lbStage : this.heroes[this.index];
      var pin = scope.querySelector('[data-rw-pin="' + n + '"]');
      var card = this.panels[this.index].querySelector('[data-rw-card="' + n + '"]');
      if (pin) pin.classList.add('is-hot');
      if (card) { card.classList.add('is-hot'); if (scroll) this.reveal(card); }
    }

    /* ---- ver look ---- */
    openZoom() {
      if (this.zoomed) return;
      this.engage();
      this.hot(null);
      this.zoomed = true;
      clearTimeout(this.zoomTimer);
      var hero = this.heroes[this.index];
      var from = hero.querySelector('.rw__figure').getBoundingClientRect();
      var wrap = document.createElement('div');
      wrap.className = 'rw__lb-model';
      wrap.appendChild(hero.querySelector('.rw__shadow').cloneNode(true));
      var figure = hero.querySelector('.rw__figure').cloneNode(true);
      wrap.appendChild(figure);
      figure.querySelector('.rw__zoom').remove();
      figure.querySelectorAll('.rw__pin').forEach(function (p) { p.tabIndex = 0; });
      var img = figure.querySelector('img');
      img.loading = 'eager';
      img.classList.add('is-decoded');
      wrap.style.setProperty('--rw-foot', hero.style.getPropertyValue('--rw-foot') || 0);
      this.lbStage.textContent = '';
      this.lbStage.appendChild(wrap);
      this.querySelector('[data-rw-lb-kicker]').textContent = this.lb.dataset.word + ' ' + pad(this.index + 1);
      this.querySelector('[data-rw-lb-name]').textContent = LOOKS[this.index].name;
      this.classList.add('rw--zoom');
      this.lb.setAttribute('aria-hidden', 'false');
      var cs = getComputedStyle(this.lbStage);
      var sw = this.lbStage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var sh = this.lbStage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      var h = Math.max(160, Math.min(sh, sw / 0.5625));
      wrap.style.setProperty('--rw-model-h', h + 'px');
      img.sizes = Math.round(h * 0.5625) + 'px';
      if (!this.reduced) {
        var to = figure.getBoundingClientRect();
        this.flip = 'translate3d(' + (from.left - to.left) + 'px,' + (from.bottom - to.bottom) + 'px,0) scale(' + (from.height / to.height) + ')';
        wrap.style.transition = 'none';
        wrap.style.transform = this.flip;
        void wrap.offsetWidth;
        wrap.style.transition = '';
        wrap.style.transform = '';
      }
      this.querySelector('[data-rw-zoom-close]').focus({ preventScroll: true });
    }
    closeZoom() {
      if (!this.zoomed) return;
      var self = this, inside = this.lb.contains(document.activeElement);
      this.zoomed = false;
      var wrap = this.lbStage.firstElementChild;
      if (wrap && !this.reduced) wrap.style.transform = this.flip;
      this.classList.remove('rw--zoom');
      this.lb.setAttribute('aria-hidden', 'true');
      this.zoomTimer = setTimeout(function () { if (!self.zoomed) self.lbStage.textContent = ''; }, 950);
      this.hot(null);
      if (inside) this.stage.focus({ preventScroll: true });
    }
  }

  initBag();
  customElements.define('runway-section', RunwaySection);
})();
